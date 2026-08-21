export interface ClaimedNotificationEvent {
  id: number;
  network: "lisboa";
  line: string;
  event: "problem_started" | "problem_resolved";
  status_text: string;
  observed_at: string;
  expo_push_tokens: string[];
}

export interface ClaimedNotificationReceipt {
  notification_id: number;
  expo_push_token: string;
  expo_receipt_id: string;
}

export interface ExpoPushTicket {
  status: "ok" | "error";
  id?: string;
  message?: string;
  details?: { error?: string };
}

export interface ExpoPushReceipt {
  status: "ok" | "error";
  message?: string;
  details?: { error?: string };
}

export interface AcceptedNotificationDelivery {
  pushToken: string;
  receiptId: string;
}

export interface NotificationDeliveryResult {
  acceptedDeliveries: AcceptedNotificationDelivery[];
  invalidTokens: string[];
  error: string | null;
}

export interface NotificationReceiptResult {
  successfulReceiptIds: string[];
  invalidReceiptIds: string[];
  failedReceiptIds: string[];
  missingReceiptIds: string[];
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

interface NotificationReceiptDependencies {
  claimReceipts: (claimToken: string) => Promise<ClaimedNotificationReceipt[]>;
  createClaimToken: () => string;
  fetchReceipts: (receiptIds: string[]) => Promise<Record<string, ExpoPushReceipt>>;
  recordResult: (
    claimToken: string,
    receiptResult: NotificationReceiptResult,
  ) => Promise<void>;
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
  let acceptedNotifications = 0;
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
      acceptedNotifications += deliveryResult.acceptedDeliveries.length;

      if (deliveryResult.error) {
        dispatchFailed = true;
        break;
      }
    }
  }

  if (dispatchFailed) throw new Error("One or more notification events failed");
  return acceptedNotifications;
}

export async function processPendingNotificationReceipts(
  dependencies: NotificationReceiptDependencies,
): Promise<number> {
  const claimToken = dependencies.createClaimToken();
  const claimedReceipts = await dependencies.claimReceipts(claimToken);
  validateClaimedNotificationReceipts(claimedReceipts);
  if (claimedReceipts.length === 0) return 0;

  const receiptIds = claimedReceipts.map(({ expo_receipt_id: receiptId }) => receiptId);
  let receipts: Record<string, ExpoPushReceipt>;

  try {
    receipts = await dependencies.fetchReceipts(receiptIds);
  } catch (error) {
    await dependencies.recordResult(claimToken, {
      ...emptyReceiptResult(),
      error: safeErrorMessage(error),
    });
    throw error;
  }

  const receiptResult = parseExpoPushReceipts(receiptIds, receipts);
  await dependencies.recordResult(claimToken, receiptResult);
  return receiptResult.successfulReceiptIds.length;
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

  const acceptedDeliveries: AcceptedNotificationDelivery[] = [];
  const invalidTokens: string[] = [];
  const pushErrors: string[] = [];

  tickets.forEach((ticket, index) => {
    if (ticket?.status === "ok" && isReceiptId(ticket.id)) {
      acceptedDeliveries.push({ pushToken: pushTokens[index], receiptId: ticket.id });
      return;
    }
    if (ticket?.status === "error" && ticket.details?.error === "DeviceNotRegistered") {
      invalidTokens.push(pushTokens[index]);
      return;
    }
    pushErrors.push(ticket?.message || "Unknown Expo push ticket error");
  });

  return {
    acceptedDeliveries,
    invalidTokens,
    error: pushErrors.length > 0 ? pushErrors.join("; ").slice(0, 500) : null,
  };
}

export function parseExpoPushReceipts(
  receiptIds: string[],
  receipts: Record<string, ExpoPushReceipt>,
): NotificationReceiptResult {
  if (!isRecord(receipts)) {
    return {
      ...emptyReceiptResult(),
      error: "Expo push receipt response is invalid",
    };
  }

  const successfulReceiptIds: string[] = [];
  const invalidReceiptIds: string[] = [];
  const failedReceiptIds: string[] = [];
  const missingReceiptIds: string[] = [];

  for (const receiptId of receiptIds) {
    const receipt = receipts[receiptId];
    if (!receipt) {
      missingReceiptIds.push(receiptId);
    } else if (receipt.status === "ok") {
      successfulReceiptIds.push(receiptId);
    } else if (receipt.status === "error" && receipt.details?.error === "DeviceNotRegistered") {
      invalidReceiptIds.push(receiptId);
    } else {
      failedReceiptIds.push(receiptId);
    }
  }

  return {
    successfulReceiptIds,
    invalidReceiptIds,
    failedReceiptIds,
    missingReceiptIds,
    error: null,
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

function validateClaimedNotificationReceipts(receipts: ClaimedNotificationReceipt[]) {
  if (
    !Array.isArray(receipts)
    || !receipts.every((receipt) => (
      Number.isInteger(receipt?.notification_id)
      && isExpoPushToken(receipt?.expo_push_token)
      && isReceiptId(receipt?.expo_receipt_id)
    ))
  ) {
    throw new Error("Pending notification receipts are invalid");
  }
}

function isExpoPushToken(pushToken: unknown): pushToken is string {
  return typeof pushToken === "string"
    && /^(Exponent|Expo)PushToken\[[A-Za-z0-9_-]+\]$/.test(pushToken);
}

function isReceiptId(receiptId: unknown): receiptId is string {
  return typeof receiptId === "string" && receiptId.length > 0 && receiptId.length <= 200;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function emptyDeliveryResult(): NotificationDeliveryResult {
  return { acceptedDeliveries: [], invalidTokens: [], error: null };
}

function emptyReceiptResult(): NotificationReceiptResult {
  return {
    successfulReceiptIds: [],
    invalidReceiptIds: [],
    failedReceiptIds: [],
    missingReceiptIds: [],
    error: null,
  };
}

function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 500) : "Unknown error";
}
