export interface ClaimedNotificationEvent {
  id: number;
  network: "lisboa";
  line: string;
  event: "problem_started" | "problem_resolved";
  status_text: string;
  observed_at: string;
  expo_push_tokens: string[];
}

export interface ExpoPushTicket {
  status: "ok" | "error";
  message?: string;
  details?: { error?: string };
}

export interface NotificationDeliveryResult {
  sentTokens: string[];
  invalidTokens: string[];
  error: string | null;
}

interface NotificationDispatcherDependencies {
  claimEvent: (claimToken: string) => Promise<ClaimedNotificationEvent | null>;
  createClaimToken: () => string;
  recordResult: (
    notificationId: number,
    claimToken: string,
    deliveryResult: NotificationDeliveryResult,
  ) => Promise<void>;
  sendBatch: (
    notificationEvent: ClaimedNotificationEvent,
    pushTokens: string[],
  ) => Promise<ExpoPushTicket[]>;
}

interface NotificationDispatcherOptions {
  batchSize?: number;
  maxEvents?: number;
}

export async function dispatchPendingNotifications(
  dependencies: NotificationDispatcherDependencies,
  {
    batchSize = 100,
    maxEvents = 20,
  }: NotificationDispatcherOptions = {},
): Promise<number> {
  let dispatchedNotifications = 0;
  let dispatchFailed = false;

  for (let eventIndex = 0; eventIndex < maxEvents; eventIndex += 1) {
    const claimToken = dependencies.createClaimToken();
    const notificationEvent = await dependencies.claimEvent(claimToken);
    if (!notificationEvent) break;

    validateClaimedNotificationEvent(notificationEvent);
    const recipients = [...new Set(notificationEvent.expo_push_tokens)];
    if (recipients.length === 0) {
      await dependencies.recordResult(notificationEvent.id, claimToken, emptyDeliveryResult());
      continue;
    }

    for (let offset = 0; offset < recipients.length; offset += batchSize) {
      const batchRecipients = recipients.slice(offset, offset + batchSize);
      let tickets: ExpoPushTicket[];

      try {
        tickets = await dependencies.sendBatch(notificationEvent, batchRecipients);
      } catch (error) {
        dispatchFailed = true;
        await dependencies.recordResult(notificationEvent.id, claimToken, {
          ...emptyDeliveryResult(),
          error: safeErrorMessage(error),
        });
        break;
      }

      const deliveryResult = parseExpoPushTickets(batchRecipients, tickets);
      await dependencies.recordResult(notificationEvent.id, claimToken, deliveryResult);
      dispatchedNotifications += deliveryResult.sentTokens.length;

      if (deliveryResult.error) {
        dispatchFailed = true;
        break;
      }
    }
  }

  if (dispatchFailed) throw new Error("One or more notification events failed");
  return dispatchedNotifications;
}

export function parseExpoPushTickets(
  pushTokens: string[],
  tickets: ExpoPushTicket[],
): NotificationDeliveryResult {
  if (!Array.isArray(tickets) || tickets.length !== pushTokens.length) {
    return {
      ...emptyDeliveryResult(),
      error: "Expo push response is invalid",
    };
  }

  const sentTokens: string[] = [];
  const invalidTokens: string[] = [];
  const pushErrors: string[] = [];

  tickets.forEach((ticket, index) => {
    if (ticket?.status === "ok") {
      sentTokens.push(pushTokens[index]);
      return;
    }
    if (ticket?.status === "error" && ticket.details?.error === "DeviceNotRegistered") {
      invalidTokens.push(pushTokens[index]);
      return;
    }
    pushErrors.push(ticket?.message || "Unknown Expo push ticket error");
  });

  return {
    sentTokens,
    invalidTokens,
    error: pushErrors.length > 0 ? pushErrors.join("; ").slice(0, 500) : null,
  };
}

function validateClaimedNotificationEvent(notificationEvent: ClaimedNotificationEvent) {
  if (
    !notificationEvent
    || !Number.isInteger(notificationEvent.id)
    || notificationEvent.network !== "lisboa"
    || !["Azul", "Amarela", "Verde", "Vermelha"].includes(notificationEvent.line)
    || !["problem_started", "problem_resolved"].includes(notificationEvent.event)
    || typeof notificationEvent.status_text !== "string"
    || !notificationEvent.status_text.trim()
    || typeof notificationEvent.observed_at !== "string"
    || !Array.isArray(notificationEvent.expo_push_tokens)
    || !notificationEvent.expo_push_tokens.every(isExpoPushToken)
  ) {
    throw new Error("Pending notification event is invalid");
  }
}

function isExpoPushToken(pushToken: unknown): pushToken is string {
  return typeof pushToken === "string"
    && /^(Exponent|Expo)PushToken\[[A-Za-z0-9_-]+\]$/.test(pushToken);
}

function emptyDeliveryResult(): NotificationDeliveryResult {
  return { sentTokens: [], invalidTokens: [], error: null };
}

function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 500) : "Unknown error";
}
