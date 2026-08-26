import {
  dispatchPendingNotifications,
  processPendingNotificationReceipts,
  type ClaimedNotificationEvent,
  type ClaimedNotificationReceipt,
  type ExpoPushReceipt,
  type ExpoPushTicket,
  type NotificationDeliveryResult,
  type NotificationReceiptResult,
} from "./notification-dispatch.ts";
import {
  dispatchPendingWebPushNotifications,
  type ClaimedWebPushEvent,
  type WebPushDeliveryResult,
} from "./web-push-dispatch.ts";
import { sendWebPushBatch } from "./web-push-sender.ts";
import { dispatchNotificationChannels } from "./notification-channels.ts";

const LINE_STATUS_URL = "https://app.metrolisboa.pt/status/getLinhas.php";
const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
const EXPO_RECEIPTS_URL = "https://exp.host/--/api/v2/push/getReceipts";
const NOTIFICATION_LEASE_SECONDS = 300;
const NOTIFICATION_RECEIPT_DELAY_SECONDS = 900;
const LINES = [
  ["Azul", "azul"],
  ["Amarela", "amarela"],
  ["Verde", "verde"],
  ["Vermelha", "vermelha"],
] as const;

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
    let confirmedNotifications = 0;
    let receiptProcessingError: unknown;
    try {
      confirmedNotifications = await processPendingNotificationReceipts({
        claimReceipts: claimNotificationReceipts,
        createClaimToken: () => crypto.randomUUID(),
        fetchReceipts: fetchNotificationReceipts,
        recordResult: recordNotificationReceiptResults,
      });
    } catch (error) {
      receiptProcessingError = error;
    }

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

    const channelResults = await dispatchNotificationChannels(
      () => dispatchPendingNotifications({
        claimEvent: claimNotificationEvent,
        createClaimToken: () => crypto.randomUUID(),
        recordResult: recordNotificationDeliveryResult,
        sendBatch: sendNotificationBatch,
      }),
      () => webPushConfigured()
        ? dispatchPendingWebPushNotifications({
          claimEvent: claimWebPushNotificationEvent,
          createClaimToken: () => crypto.randomUUID(),
          recordResult: recordWebPushNotificationDeliveryResult,
          sendBatch: sendWebPushBatch,
        })
        : Promise.resolve(0),
    );

    const dispatchErrors = [
      receiptProcessingError,
      ...channelResults.errors,
    ].filter(Boolean);
    if (dispatchErrors.length > 0) {
      throw new Error(dispatchErrors.map(safeErrorMessage).join("; "));
    }

    const acceptedNotifications = channelResults.mobile;
    const acceptedWebPushNotifications = channelResults.webPush;

    return Response.json({
      ok: true,
      observedAt,
      lines: snapshot,
      acceptedNotifications,
      acceptedWebPushNotifications,
      confirmedNotifications,
    });
  } catch (error) {
    console.error("Interruption monitor failed", safeErrorMessage(error));
    return Response.json({ error: "monitor_failed" }, { status: 502 });
  }
});

async function sendNotificationBatch(
  notificationEvent: ClaimedNotificationEvent,
  recipients: string[],
): Promise<ExpoPushTicket[]> {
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

  const messages = recipients.map((pushToken) => ({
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
  return payload?.data as ExpoPushTicket[];
}

async function claimNotificationEvent(
  claimToken: string,
): Promise<ClaimedNotificationEvent | null> {
  const claimedEvents = await callDatabaseRpc<ClaimedNotificationEvent[]>(
    "claim_mobile_notification_event",
    {
      notification_claim_token: claimToken,
      notification_lease_seconds: NOTIFICATION_LEASE_SECONDS,
    },
  );
  if (!Array.isArray(claimedEvents) || claimedEvents.length > 1) {
    throw new Error("Claimed notification response is invalid");
  }
  return claimedEvents[0] ?? null;
}

async function recordNotificationDeliveryResult(
  notificationId: number,
  claimToken: string,
  deliveryResult: NotificationDeliveryResult,
): Promise<void> {
  const acceptedTokens = deliveryResult.acceptedDeliveries.map(({ pushToken }) => pushToken);
  const receiptIds = deliveryResult.acceptedDeliveries.map(({ receiptId }) => receiptId);
  await callDatabaseRpc("record_mobile_notification_delivery_result", {
    notification_id: notificationId,
    notification_claim_token: claimToken,
    notification_accepted_tokens: acceptedTokens,
    notification_receipt_ids: receiptIds,
    notification_invalid_tokens: deliveryResult.invalidTokens,
    notification_error: deliveryResult.error,
  });
}

async function claimNotificationReceipts(
  claimToken: string,
): Promise<ClaimedNotificationReceipt[]> {
  const claimedReceipts = await callDatabaseRpc<ClaimedNotificationReceipt[]>(
    "claim_mobile_notification_receipts",
    {
      notification_claim_token: claimToken,
      notification_receipt_delay_seconds: NOTIFICATION_RECEIPT_DELAY_SECONDS,
      notification_lease_seconds: NOTIFICATION_LEASE_SECONDS,
      notification_batch_size: 1000,
    },
  );
  if (!Array.isArray(claimedReceipts)) {
    throw new Error("Claimed notification receipts response is invalid");
  }
  return claimedReceipts;
}

async function fetchNotificationReceipts(
  receiptIds: string[],
): Promise<Record<string, ExpoPushReceipt>> {
  const headers: Record<string, string> = {
    accept: "application/json",
    "content-type": "application/json",
  };
  const expoAccessToken = Deno.env.get("EXPO_ACCESS_TOKEN");
  if (expoAccessToken) headers.authorization = `Bearer ${expoAccessToken}`;

  const response = await fetch(EXPO_RECEIPTS_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ ids: receiptIds }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Expo receipts HTTP ${response.status}`);

  const payload = await response.json();
  if (!payload?.data || typeof payload.data !== "object" || Array.isArray(payload.data)) {
    throw new Error("Expo push receipt response is invalid");
  }
  return payload.data as Record<string, ExpoPushReceipt>;
}

async function recordNotificationReceiptResults(
  claimToken: string,
  receiptResult: NotificationReceiptResult,
): Promise<void> {
  await callDatabaseRpc("record_mobile_notification_receipt_results", {
    notification_claim_token: claimToken,
    notification_successful_receipt_ids: receiptResult.successfulReceiptIds,
    notification_invalid_receipt_ids: receiptResult.invalidReceiptIds,
    notification_failed_receipt_ids: receiptResult.failedReceiptIds,
    notification_missing_receipt_ids: receiptResult.missingReceiptIds,
    notification_error: receiptResult.error,
  });
}

async function claimWebPushNotificationEvent(
  claimToken: string,
): Promise<ClaimedWebPushEvent | null> {
  const claimedEvents = await callDatabaseRpc<ClaimedWebPushEvent[]>(
    "claim_web_push_notification_event",
    {
      notification_claim_token: claimToken,
      notification_lease_seconds: NOTIFICATION_LEASE_SECONDS,
    },
  );
  if (!Array.isArray(claimedEvents) || claimedEvents.length > 1) {
    throw new Error("Claimed web push notification response is invalid");
  }
  return claimedEvents[0] ?? null;
}

async function recordWebPushNotificationDeliveryResult(
  notificationId: number,
  claimToken: string,
  deliveryResult: WebPushDeliveryResult,
): Promise<void> {
  await callDatabaseRpc("record_web_push_notification_delivery_result", {
    notification_id: notificationId,
    notification_claim_token: claimToken,
    notification_successful_installation_ids: deliveryResult.successfulInstallationIds,
    notification_invalid_installation_ids: deliveryResult.invalidInstallationIds,
    notification_temporary_installation_ids: deliveryResult.temporaryInstallationIds,
    notification_error: deliveryResult.error,
  });
}

function webPushConfigured(): boolean {
  return Boolean(
    Deno.env.get("WEB_PUSH_VAPID_PUBLIC_KEY")
    && Deno.env.get("WEB_PUSH_VAPID_PRIVATE_KEY")
    && Deno.env.get("WEB_PUSH_VAPID_SUBJECT"),
  );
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

function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 500) : "Unknown error";
}
