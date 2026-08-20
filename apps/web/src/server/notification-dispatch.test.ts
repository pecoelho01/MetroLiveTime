import { describe, expect, it, vi } from "vitest";
import {
  dispatchPendingNotifications,
  type ClaimedNotificationEvent,
  type ExpoPushTicket,
  type NotificationDeliveryResult,
} from "../../../../supabase/functions/monitor-interruptions/notification-dispatch";

const PUSH_TOKENS = [
  "ExponentPushToken[first-token]",
  "ExponentPushToken[second-token]",
  "ExponentPushToken[third-token]",
];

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
    const sendBatch = vi.fn().mockResolvedValue(PUSH_TOKENS.map(() => ({ status: "ok" })));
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
      .mockResolvedValueOnce([{ status: "ok" }, { status: "ok" }])
      .mockResolvedValueOnce([{ status: "ok" }]);
    const recordResult = vi.fn().mockResolvedValue(undefined);

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
      { batchSize: 2 },
    )).resolves.toBe(3);

    expect(recordResult).toHaveBeenNthCalledWith(1, 42, "claim-1", {
      sentTokens: PUSH_TOKENS.slice(0, 2),
      invalidTokens: [],
      error: null,
    });
    expect(recordResult).toHaveBeenNthCalledWith(2, 42, "claim-1", {
      sentTokens: [PUSH_TOKENS[2]],
      invalidTokens: [],
      error: null,
    });
  });

  it("preserva sucessos quando a resposta do Expo é parcial", async () => {
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const sendBatch = vi.fn().mockResolvedValue([
      { status: "ok" },
      { status: "error", message: "Rate exceeded" },
      { status: "ok" },
    ] satisfies ExpoPushTicket[]);

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
    )).rejects.toThrow("One or more notification events failed");

    expect(recordResult).toHaveBeenCalledWith(42, "claim-1", {
      sentTokens: [PUSH_TOKENS[0], PUSH_TOKENS[2]],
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
        ...deliveryResult.sentTokens,
        ...deliveryResult.invalidTokens,
      ]);
      pendingTokens = pendingTokens.filter((pushToken) => !completedTokens.has(pushToken));
    });
    const sendBatch = vi.fn()
      .mockResolvedValueOnce([
        { status: "ok" },
        { status: "error", message: "Temporary failure" },
        { status: "ok" },
      ])
      .mockResolvedValueOnce([{ status: "ok" }]);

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
      { status: "ok" },
      { status: "error", details: { error: "DeviceNotRegistered" } },
      { status: "ok" },
    ] satisfies ExpoPushTicket[]);

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
    )).resolves.toBe(2);

    expect(recordResult).toHaveBeenCalledWith(42, "claim-1", {
      sentTokens: [PUSH_TOKENS[0], PUSH_TOKENS[2]],
      invalidTokens: [PUSH_TOKENS[1]],
      error: null,
    });
  });

  it("mantém os lotes anteriores concluídos quando um pedido HTTP falha", async () => {
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const sendBatch = vi.fn()
      .mockResolvedValueOnce([{ status: "ok" }, { status: "ok" }])
      .mockRejectedValueOnce(new Error("Expo push HTTP 503"));

    await expect(dispatchPendingNotifications(
      dispatcherDependencies({ recordResult, sendBatch }),
      { batchSize: 2 },
    )).rejects.toThrow("One or more notification events failed");

    expect(recordResult).toHaveBeenNthCalledWith(1, 42, "claim-1", {
      sentTokens: PUSH_TOKENS.slice(0, 2),
      invalidTokens: [],
      error: null,
    });
    expect(recordResult).toHaveBeenNthCalledWith(2, 42, "claim-1", {
      sentTokens: [],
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
      sentTokens: [],
      invalidTokens: [],
      error: "Expo push response is invalid",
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
