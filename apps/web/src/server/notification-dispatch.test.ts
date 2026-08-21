import { describe, expect, it, vi } from "vitest";
import {
  dispatchPendingNotifications,
  parseExpoPushReceipts,
  processPendingNotificationReceipts,
  type ClaimedNotificationEvent,
  type ClaimedNotificationReceipt,
  type ExpoPushReceipt,
  type ExpoPushTicket,
  type NotificationDeliveryResult,
} from "../../../../supabase/functions/monitor-interruptions/notification-dispatch";

const PUSH_TOKENS = [
  "ExponentPushToken[first-token]",
  "ExponentPushToken[second-token]",
  "ExponentPushToken[third-token]",
];
const RECEIPT_IDS = ["receipt-first", "receipt-second", "receipt-third"];

const notificationEvent: ClaimedNotificationEvent = {
  id: 42,
  network: "lisboa",
  line: "Azul",
  event: "problem_started",
  status_text: "Circulação condicionada",
  observed_at: "2026-08-20T20:00:00.000Z",
  expo_push_tokens: PUSH_TOKENS,
};

describe("dispatcher de notificações móveis", () => {
  it("reclama cada evento uma vez entre execuções concorrentes", async () => {
    let claimed = false;
    const claimEvent = vi.fn(async () => {
      if (claimed) return null;
      claimed = true;
      return notificationEvent;
    });
    const sendBatch = vi.fn().mockResolvedValue(RECEIPT_IDS.map(expoTicket));
    const recordResult = vi.fn().mockResolvedValue(undefined);

    const dispatched = await Promise.all([
      dispatchPendingNotifications(dispatcherDependencies({ claimEvent, recordResult, sendBatch })),
      dispatchPendingNotifications(dispatcherDependencies({ claimEvent, recordResult, sendBatch })),
    ]);

    expect(dispatched.sort()).toEqual([0, 3]);
    expect(sendBatch).toHaveBeenCalledTimes(1);
  });

  it("persiste os resultados de cada lote antes de enviar o seguinte", async () => {
    const sendBatch = vi.fn()
      .mockResolvedValueOnce(RECEIPT_IDS.slice(0, 2).map(expoTicket))
      .mockResolvedValueOnce([expoTicket(RECEIPT_IDS[2])]);
    const recordResult = vi.fn().mockResolvedValue(undefined);

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
      { batchSize: 2 },
    )).resolves.toBe(3);

    expect(recordResult).toHaveBeenNthCalledWith(1, 42, "claim-1", {
      acceptedDeliveries: [
        { pushToken: PUSH_TOKENS[0], receiptId: RECEIPT_IDS[0] },
        { pushToken: PUSH_TOKENS[1], receiptId: RECEIPT_IDS[1] },
      ],
      invalidTokens: [],
      error: null,
    });
    expect(recordResult).toHaveBeenNthCalledWith(2, 42, "claim-1", {
      acceptedDeliveries: [
        { pushToken: PUSH_TOKENS[2], receiptId: RECEIPT_IDS[2] },
      ],
      invalidTokens: [],
      error: null,
    });
  });

  it("preserva sucessos quando a resposta do Expo é parcial", async () => {
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const sendBatch = vi.fn().mockResolvedValue([
      expoTicket(RECEIPT_IDS[0]),
      { status: "error", message: "Rate exceeded" },
      expoTicket(RECEIPT_IDS[2]),
    ] satisfies ExpoPushTicket[]);

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
    )).rejects.toThrow("One or more notification events failed");

    expect(recordResult).toHaveBeenCalledWith(42, "claim-1", {
      acceptedDeliveries: [
        { pushToken: PUSH_TOKENS[0], receiptId: RECEIPT_IDS[0] },
        { pushToken: PUSH_TOKENS[2], receiptId: RECEIPT_IDS[2] },
      ],
      invalidTokens: [],
      error: "Rate exceeded",
    });
  });

  it("repete apenas os destinatários que ficaram pendentes", async () => {
    let pendingTokens = [...PUSH_TOKENS];
    const recordedResults: NotificationDeliveryResult[] = [];
    const claimEvent = vi.fn(async () => (
      pendingTokens.length > 0
        ? { ...notificationEvent, expo_push_tokens: [...pendingTokens] }
        : null
    ));
    const recordResult = vi.fn(async (
      _notificationId: number,
      _claimToken: string,
      deliveryResult: NotificationDeliveryResult,
    ) => {
      recordedResults.push(deliveryResult);
      const completedTokens = new Set([
        ...deliveryResult.acceptedDeliveries.map(({ pushToken }) => pushToken),
        ...deliveryResult.invalidTokens,
      ]);
      pendingTokens = pendingTokens.filter((pushToken) => !completedTokens.has(pushToken));
    });
    const sendBatch = vi.fn()
      .mockResolvedValueOnce([
        expoTicket(RECEIPT_IDS[0]),
        { status: "error", message: "Temporary failure" },
        expoTicket(RECEIPT_IDS[2]),
      ])
      .mockResolvedValueOnce([expoTicket(RECEIPT_IDS[1])]);

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ claimEvent, recordResult, sendBatch }),
      { maxEvents: 1 },
    )).rejects.toThrow("One or more notification events failed");
    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ claimEvent, recordResult, sendBatch }),
      { maxEvents: 1 },
    )).resolves.toBe(1);

    expect(sendBatch).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ id: 42 }),
      [PUSH_TOKENS[1]],
    );
    expect(recordedResults).toHaveLength(2);
  });

  it("desativa DeviceNotRegistered sem repetir os restantes destinatários", async () => {
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const sendBatch = vi.fn().mockResolvedValue([
      expoTicket(RECEIPT_IDS[0]),
      { status: "error", details: { error: "DeviceNotRegistered" } },
      expoTicket(RECEIPT_IDS[2]),
    ] satisfies ExpoPushTicket[]);

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
    )).resolves.toBe(2);

    expect(recordResult).toHaveBeenCalledWith(42, "claim-1", {
      acceptedDeliveries: [
        { pushToken: PUSH_TOKENS[0], receiptId: RECEIPT_IDS[0] },
        { pushToken: PUSH_TOKENS[2], receiptId: RECEIPT_IDS[2] },
      ],
      invalidTokens: [PUSH_TOKENS[1]],
      error: null,
    });
  });

  it("mantém os lotes anteriores concluídos quando um pedido HTTP falha", async () => {
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const sendBatch = vi.fn()
      .mockResolvedValueOnce(RECEIPT_IDS.slice(0, 2).map(expoTicket))
      .mockRejectedValueOnce(new Error("Expo push HTTP 503"));

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
      { batchSize: 2 },
    )).rejects.toThrow("One or more notification events failed");

    expect(recordResult).toHaveBeenNthCalledWith(1, 42, "claim-1", {
      acceptedDeliveries: [
        { pushToken: PUSH_TOKENS[0], receiptId: RECEIPT_IDS[0] },
        { pushToken: PUSH_TOKENS[1], receiptId: RECEIPT_IDS[1] },
      ],
      invalidTokens: [],
      error: null,
    });
    expect(recordResult).toHaveBeenNthCalledWith(2, 42, "claim-1", {
      acceptedDeliveries: [],
      invalidTokens: [],
      error: "Expo push HTTP 503",
    });
  });

  it("regista respostas inválidas para recuperação posterior", async () => {
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const sendBatch = vi.fn().mockResolvedValue([{ status: "ok" }]);

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
    )).rejects.toThrow("One or more notification events failed");

    expect(recordResult).toHaveBeenCalledWith(42, "claim-1", {
      acceptedDeliveries: [],
      invalidTokens: [],
      error: "Expo push response is invalid",
    });
  });

  it("não conclui um envio aceite sem um ID de receipt", async () => {
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const sendBatch = vi.fn().mockResolvedValue([
      expoTicket(RECEIPT_IDS[0]),
      { status: "ok" },
      expoTicket(RECEIPT_IDS[2]),
    ]);

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
    )).rejects.toThrow("One or more notification events failed");

    expect(recordResult).toHaveBeenCalledWith(42, "claim-1", {
      acceptedDeliveries: [
        { pushToken: PUSH_TOKENS[0], receiptId: RECEIPT_IDS[0] },
        { pushToken: PUSH_TOKENS[2], receiptId: RECEIPT_IDS[2] },
      ],
      invalidTokens: [],
      error: "Unknown Expo push ticket error",
    });
  });
});

describe("receipts de notificações móveis", () => {
  const claimedReceipts: ClaimedNotificationReceipt[] = PUSH_TOKENS.map((pushToken, index) => ({
    notification_id: 42,
    expo_push_token: pushToken,
    expo_receipt_id: RECEIPT_IDS[index],
  }));

  it("reclama cada receipt uma vez entre execuções concorrentes", async () => {
    let claimed = false;
    const claimReceipts = vi.fn(async () => {
      if (claimed) return [];
      claimed = true;
      return claimedReceipts;
    });
    const receiptResponse: Record<string, ExpoPushReceipt> = Object.fromEntries(
      RECEIPT_IDS.map((receiptId) => [receiptId, { status: "ok" }]),
    );
    const fetchReceipts = vi.fn().mockResolvedValue(receiptResponse);
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const dependencies = () => ({
      claimReceipts,
      createClaimToken: () => crypto.randomUUID(),
      fetchReceipts,
      recordResult,
    });

    await expect(Promise.all([
      processPendingNotificationReceipts(dependencies()),
      processPendingNotificationReceipts(dependencies()),
    ])).resolves.toEqual(expect.arrayContaining([0, 3]));

    expect(fetchReceipts).toHaveBeenCalledTimes(1);
  });

  it("só confirma a entrega depois de receber um receipt ok", async () => {
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const fetchReceipts = vi.fn().mockResolvedValue({
      [RECEIPT_IDS[0]]: { status: "ok" },
      [RECEIPT_IDS[1]]: {
        status: "error",
        details: { error: "DeviceNotRegistered" },
      },
      [RECEIPT_IDS[2]]: { status: "error", message: "InvalidCredentials" },
    } satisfies Record<string, ExpoPushReceipt>);

    await expect(processPendingNotificationReceipts({
      claimReceipts: vi.fn().mockResolvedValue(claimedReceipts),
      createClaimToken: () => "receipt-claim",
      fetchReceipts,
      recordResult,
    })).resolves.toBe(1);

    expect(fetchReceipts).toHaveBeenCalledWith(RECEIPT_IDS);
    expect(recordResult).toHaveBeenCalledWith("receipt-claim", {
      successfulReceiptIds: [RECEIPT_IDS[0]],
      invalidReceiptIds: [RECEIPT_IDS[1]],
      failedReceiptIds: [RECEIPT_IDS[2]],
      missingReceiptIds: [],
      error: null,
    });
  });

  it("mantém receipts ainda indisponíveis para uma consulta posterior", () => {
    expect(parseExpoPushReceipts(RECEIPT_IDS, {
      [RECEIPT_IDS[0]]: { status: "ok" },
    })).toEqual({
      successfulReceiptIds: [RECEIPT_IDS[0]],
      invalidReceiptIds: [],
      failedReceiptIds: [],
      missingReceiptIds: RECEIPT_IDS.slice(1),
      error: null,
    });
  });

  it("liberta a reclamação quando a consulta dos receipts falha", async () => {
    const recordResult = vi.fn().mockResolvedValue(undefined);

    await expect(processPendingNotificationReceipts({
      claimReceipts: vi.fn().mockResolvedValue(claimedReceipts),
      createClaimToken: () => "receipt-claim",
      fetchReceipts: vi.fn().mockRejectedValue(new Error("Expo receipts HTTP 503")),
      recordResult,
    })).rejects.toThrow("Expo receipts HTTP 503");

    expect(recordResult).toHaveBeenCalledWith("receipt-claim", {
      successfulReceiptIds: [],
      invalidReceiptIds: [],
      failedReceiptIds: [],
      missingReceiptIds: [],
      error: "Expo receipts HTTP 503",
    });
  });
});

function dispatcherDependencies({
  claimEvent = vi.fn()
    .mockResolvedValueOnce(notificationEvent)
    .mockResolvedValue(null),
  recordResult,
  sendBatch,
}: {
  claimEvent?: (claimToken: string) => Promise<ClaimedNotificationEvent | null>;
  recordResult: (
    notificationId: number,
    claimToken: string,
    deliveryResult: NotificationDeliveryResult,
  ) => Promise<void>;
  sendBatch: (
    event: ClaimedNotificationEvent,
    pushTokens: string[],
  ) => Promise<ExpoPushTicket[]>;
}) {
  let claimNumber = 0;
  return {
    claimEvent,
    createClaimToken: () => `claim-${claimNumber += 1}`,
    recordResult,
    sendBatch,
  };
}

function expoTicket(receiptId: string): ExpoPushTicket {
  return { status: "ok", id: receiptId };
}
