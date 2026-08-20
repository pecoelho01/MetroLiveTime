const LINE_STATUS_URL = "https://app.metrolisboa.pt/status/getLinhas.php";
const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
const EXPO_PUSH_TOKEN_PATTERN = /^(Exponent|Expo)PushToken\[[A-Za-z0-9_-]+\]$/;
const EXPO_PUSH_BATCH_SIZE = 100;
const LINES = [
  ["Azul", "azul"],
  ["Amarela", "amarela"],
  ["Verde", "verde"],
  ["Vermelha", "vermelha"],
] as const;

interface NotificationEvent {
  id: number;
  network: "lisboa";
  line: string;
  event: "problem_started" | "problem_resolved";
  status_text: string;
  observed_at: string;
}

interface NotificationRecipient {
  expo_push_token: string;
}

interface ExpoPushTicket {
  status: "ok" | "error";
  message?: string;
  details?: { error?: string };
}

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function isOperational(value: string) {
  return normalizeText(value) === "ok";
}

function isInterrupted(value: string) {
  return /interromp|interrup|suspend|parad|sem circul|encerr|fora de servico/.test(normalizeText(value));
}

function secretKey() {
  const legacyKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacyKey) return legacyKey;

  const secretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (secretKeys) {
    const parsed = JSON.parse(secretKeys);
    if (parsed.default) return String(parsed.default);
  }

  throw new Error("Supabase server key is unavailable");
}

Deno.serve(async (request) => {
  if (request.method !== "POST" && request.method !== "GET") {
    return Response.json({ error: "method_not_allowed" }, { status: 405 });
  }

  const cronSecret = Deno.env.get("CRON_SECRET");
  const suppliedSecret = request.headers.get("x-cron-secret");
  if (!cronSecret || !suppliedSecret || suppliedSecret !== cronSecret) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const statusResponse = await fetch(LINE_STATUS_URL, {
      headers: { accept: "application/json", "user-agent": "MetroLiveTime/1.0" },
      signal: AbortSignal.timeout(12_000),
    });
    if (!statusResponse.ok) throw new Error(`Metro status HTTP ${statusResponse.status}`);

    const payload = await statusResponse.json();
    const status = payload?.resposta;
    if (!status || typeof status !== "object") throw new Error("Metro status payload is invalid");

    const snapshot = LINES.map(([line, key]) => {
      const value = String(status[key] || "").trim();
      if (!value) throw new Error(`Missing status for ${line}`);
      return {
        line,
        status: value,
        interrupted: isInterrupted(value),
        problem: !isOperational(value),
      };
    });

    const observedAt = new Date().toISOString();
    await callDatabaseRpc("record_metro_line_snapshot", {
      snapshot: snapshot.map(({ line, status, interrupted }) => ({ line, status, interrupted })),
      observed_at: observedAt,
    });
    await callDatabaseRpc("record_mobile_line_notification_snapshot", {
      snapshot: snapshot.map(({ line, status, problem }) => ({ line, status, problem })),
      observed_at: observedAt,
    });

    const dispatchedNotifications = await dispatchPendingNotifications();

    return Response.json({
      ok: true,
      observedAt,
      lines: snapshot,
      dispatchedNotifications,
    });
  } catch (error) {
    console.error("Interruption monitor failed", safeErrorMessage(error));
    return Response.json({ error: "monitor_failed" }, { status: 502 });
  }
});

async function dispatchPendingNotifications(): Promise<number> {
  const pendingEvents = await callDatabaseRpc<NotificationEvent[]>(
    "get_pending_mobile_notifications",
    { notification_limit: 20 },
  );
  if (!Array.isArray(pendingEvents)) {
    throw new Error("Pending notification response is invalid");
  }

  let dispatchedNotifications = 0;
  let dispatchFailed = false;

  for (const notificationEvent of pendingEvents) {
    try {
      validateNotificationEvent(notificationEvent);
      const recipients = await notificationRecipients(notificationEvent);
      await sendNotificationEvent(notificationEvent, recipients);
      await completeNotificationEvent(notificationEvent.id, null);
      dispatchedNotifications += recipients.length;
    } catch (error) {
      dispatchFailed = true;
      await completeNotificationEvent(notificationEvent.id, safeErrorMessage(error));
      console.error(
        `Notification dispatch failed for outbox event ${notificationEvent.id}`,
        safeErrorMessage(error),
      );
    }
  }

  if (dispatchFailed) throw new Error("One or more notification events failed");
  return dispatchedNotifications;
}

async function notificationRecipients(
  notificationEvent: NotificationEvent,
): Promise<string[]> {
  const response = await callDatabaseRpc<NotificationRecipient[]>(
    "get_mobile_notification_recipients",
    {
      notification_network: notificationEvent.network,
      notification_line: notificationEvent.line,
    },
  );
  if (!Array.isArray(response)) throw new Error("Notification recipients response is invalid");

  const tokens = response.map((recipient) => recipient?.expo_push_token);
  if (!tokens.every((token) => typeof token === "string" && EXPO_PUSH_TOKEN_PATTERN.test(token))) {
    throw new Error("A notification recipient has an invalid Expo push token");
  }
  return [...new Set(tokens as string[])];
}

async function sendNotificationEvent(
  notificationEvent: NotificationEvent,
  recipients: string[],
): Promise<void> {
  if (recipients.length === 0) return;

  const title = notificationEvent.event === "problem_started"
    ? `Problemas na Linha ${notificationEvent.line}`
    : `Linha ${notificationEvent.line} normalizada`;
  const body = notificationEvent.event === "problem_started"
    ? `A Linha ${notificationEvent.line} está com problemas. ${notificationEvent.status_text}`
    : `A circulação na Linha ${notificationEvent.line} já foi normalizada.`;
  const headers: Record<string, string> = {
    accept: "application/json",
    "content-type": "application/json",
  };
  const expoAccessToken = Deno.env.get("EXPO_ACCESS_TOKEN");
  if (expoAccessToken) headers.authorization = `Bearer ${expoAccessToken}`;

  const unregisteredTokens: string[] = [];
  const pushErrors: string[] = [];
  for (let offset = 0; offset < recipients.length; offset += EXPO_PUSH_BATCH_SIZE) {
    const batchRecipients = recipients.slice(offset, offset + EXPO_PUSH_BATCH_SIZE);
    const messages = batchRecipients.map((pushToken) => ({
      to: pushToken,
      title,
      body,
      channelId: "line-status",
      data: {
        network: notificationEvent.network,
        line: notificationEvent.line,
        event: notificationEvent.event,
      },
      sound: "default",
    }));
    const response = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(messages),
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) throw new Error(`Expo push HTTP ${response.status}`);

    const payload = await response.json();
    const tickets: ExpoPushTicket[] = payload?.data;
    if (!Array.isArray(tickets) || tickets.length !== batchRecipients.length) {
      throw new Error("Expo push response is invalid");
    }

    tickets.forEach((ticket, index) => {
      if (ticket?.status === "ok") return;
      if (ticket?.status === "error" && ticket.details?.error === "DeviceNotRegistered") {
        unregisteredTokens.push(batchRecipients[index]);
        return;
      }
      pushErrors.push(ticket?.message || "Unknown Expo push ticket error");
    });
  }

  if (unregisteredTokens.length > 0) {
    await callDatabaseRpc("disable_mobile_notification_tokens", {
      notification_tokens: unregisteredTokens,
    });
  }
  if (pushErrors.length > 0) throw new Error(pushErrors.join("; ").slice(0, 500));
}

async function completeNotificationEvent(
  notificationId: number,
  notificationError: string | null,
): Promise<void> {
  await callDatabaseRpc("complete_mobile_notification_outbox_event", {
    notification_id: notificationId,
    notification_error: notificationError,
  });
}

async function callDatabaseRpc<ResponsePayload = unknown>(
  rpcName: string,
  body: Record<string, unknown>,
): Promise<ResponsePayload> {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!supabaseUrl) throw new Error("SUPABASE_URL is unavailable");
  const key = secretKey();
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${rpcName}`, {
    method: "POST",
    headers: {
      accept: "application/json",
      apikey: key,
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });

  const responseText = await response.text();
  if (!response.ok) {
    throw new Error(`Database RPC ${rpcName} failed with HTTP ${response.status}`);
  }
  if (!responseText) return undefined as ResponsePayload;

  try {
    return JSON.parse(responseText) as ResponsePayload;
  } catch {
    throw new Error(`Database RPC ${rpcName} returned invalid JSON`);
  }
}

function validateNotificationEvent(notificationEvent: NotificationEvent) {
  if (
    !notificationEvent
    || !Number.isInteger(notificationEvent.id)
    || notificationEvent.network !== "lisboa"
    || !LINES.some(([line]) => line === notificationEvent.line)
    || !["problem_started", "problem_resolved"].includes(notificationEvent.event)
    || typeof notificationEvent.status_text !== "string"
    || !notificationEvent.status_text.trim()
    || typeof notificationEvent.observed_at !== "string"
  ) {
    throw new Error("Pending notification event is invalid");
  }
}

function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 500) : "Unknown error";
}
