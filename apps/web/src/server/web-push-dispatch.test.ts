import { describe, expect, it, vi } from "vitest";
import {
  createWebPushNotificationPayload,
  dispatchPendingWebPushNotifications,
  isSupportedPushServiceEndpoint as isDispatcherPushServiceEndpoint,
  parseWebPushAttempts,
  webPushOutcomeForStatus,
  type ClaimedWebPushEvent,
  type WebPushAttemptResult,
  type WebPushDeliveryResult,
  type WebPushRecipient,
} from "../../../../supabase/functions/monitor-interruptions/web-push-dispatch";
import { dispatchNotificationChannels } from "../../../../supabase/functions/monitor-interruptions/notification-channels";
import { isSupportedPushServiceEndpoint as isApiPushServiceEndpoint } from "@/server/web-push-notifications";

const recipients: WebPushRecipient[] = [
  recipient("123e4567-e89b-42d3-a456-426614174000"),
  recipient("223e4567-e89b-42d3-a456-426614174000"),
];
const notificationEvent: ClaimedWebPushEvent = {
  id: 81,
  network: "lisboa",
  line: "Azul",
  event: "problem_started",
  status_text: "Circulação condicionada",
  observed_at: "2026-08-26T10:00:00.000Z",
  recipients,
};

describe("dispatcher Web Push", () => {
  it.each([
    ["https://fcm.googleapis.com/wp/chrome-token", true],
    ["https://updates.push.services.mozilla.com/wpush/v2/firefox-token", true],
    ["https://web.push.apple.com/safari-token", true],
    ["https://db5p.notify.windows.com/w/?token=edge-token", true],
    ["https://attacker.example/push", false],
    ["https://fcm.googleapis.com.attacker.example/wp/token", false],
    ["https://fcm.googleapis.com/redirect/token", false],
    ["http://fcm.googleapis.com/wp/token", false],
    ["https://user:password@fcm.googleapis.com/wp/token", false],
    ["https://db5p.notify.windows.com/w/?token=id&redirect=1", false],
  ])("mantém a allowlist do API e dispatcher alinhada para %s", (endpoint, supported) => {
    const endpointUrl = new URL(endpoint);
    expect(isApiPushServiceEndpoint(endpointUrl)).toBe(supported);
    expect(isDispatcherPushServiceEndpoint(endpointUrl)).toBe(supported);
  });

  it("reclama um evento apenas uma vez em execuções concorrentes", async () => {
    let claimed = false;
    const claimEvent = vi.fn(async () => {
      if (claimed) return null;
      claimed = true;
      return notificationEvent;
    });
    const sendBatch = vi.fn().mockResolvedValue(successfulAttempts());
    const recordResult = vi.fn().mockResolvedValue(undefined);

    await expect(Promise.all([
      dispatchPendingWebPushNotifications(dependencies({ claimEvent, recordResult, sendBatch })),
      dispatchPendingWebPushNotifications(dependencies({ claimEvent, recordResult, sendBatch })),
    ])).resolves.toEqual(expect.arrayContaining([0, 2]));
    expect(sendBatch).toHaveBeenCalledOnce();
  });

  it("processa destinatários selecionados em lotes", async () => {
    const sendBatch = vi.fn()
      .mockResolvedValueOnce(successfulAttempts().slice(0, 1))
      .mockResolvedValueOnce(successfulAttempts().slice(1));
    const recordResult = vi.fn().mockResolvedValue(undefined);

    await expect(dispatchPendingWebPushNotifications(
      dependencies({ recordResult, sendBatch }),
      { batchSize: 1 },
    )).resolves.toBe(2);

    expect(recordResult).toHaveBeenNthCalledWith(1, 81, "claim-1", {
      successfulInstallationIds: [recipients[0].installation_id],
      invalidInstallationIds: [],
      temporaryInstallationIds: [],
      error: null,
    });
  });

  it("não envia quando a linha não tem subscrições selecionadas", async () => {
    const eventWithoutRecipients = { ...notificationEvent, recipients: [] };
    const sendBatch = vi.fn();
    const recordResult = vi.fn().mockResolvedValue(undefined);

    await expect(dispatchPendingWebPushNotifications(dependencies({
      claimEvent: vi.fn().mockResolvedValueOnce(eventWithoutRecipients).mockResolvedValue(null),
      recordResult,
      sendBatch,
    }))).resolves.toBe(0);

    expect(sendBatch).not.toHaveBeenCalled();
    expect(recordResult).toHaveBeenCalledWith(81, "claim-1", emptyDeliveryResult());
  });

  it("rejeita endpoints fora dos serviços Push suportados antes do envio", async () => {
    const sendBatch = vi.fn();
    const recordResult = vi.fn();
    const unsafeEvent = {
      ...notificationEvent,
      recipients: [{ ...recipients[0], endpoint: "https://attacker.example/push" }],
    };

    await expect(dispatchPendingWebPushNotifications(dependencies({
      claimEvent: vi.fn().mockResolvedValueOnce(unsafeEvent),
      recordResult,
      sendBatch,
    }))).rejects.toThrow("notification event is invalid");

    expect(sendBatch).not.toHaveBeenCalled();
    expect(recordResult).not.toHaveBeenCalled();
  });

  it("mantém falhas temporárias pendentes e permite retry", async () => {
    let pendingRecipients = [...recipients];
    const claimEvent = vi.fn(async () => (
      pendingRecipients.length > 0
        ? { ...notificationEvent, recipients: pendingRecipients }
        : null
    ));
    const recordResult = vi.fn(async (
      _id: number,
      _claim: string,
      result: WebPushDeliveryResult,
    ) => {
      const completed = new Set([
        ...result.successfulInstallationIds,
        ...result.invalidInstallationIds,
      ]);
      pendingRecipients = pendingRecipients.filter(({ installation_id }) => !completed.has(installation_id));
    });
    const sendBatch = vi.fn()
      .mockResolvedValueOnce([
        successfulAttempt(recipients[0].installation_id),
        temporaryAttempt(recipients[1].installation_id),
      ])
      .mockResolvedValueOnce([successfulAttempt(recipients[1].installation_id)]);

    await expect(dispatchPendingWebPushNotifications(
      dependencies({ claimEvent, recordResult, sendBatch }),
      { maxEvents: 1 },
    )).rejects.toThrow("web push notification events failed");
    await expect(dispatchPendingWebPushNotifications(
      dependencies({ claimEvent, recordResult, sendBatch }),
      { maxEvents: 1 },
    )).resolves.toBe(1);

    expect(sendBatch).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ id: 81 }),
      [recipients[1]],
    );
  });

  it("não reclama outro evento depois de uma falha temporária na mesma execução", async () => {
    const claimEvent = vi.fn()
      .mockResolvedValueOnce(notificationEvent)
      .mockResolvedValueOnce({ ...notificationEvent, id: 82 });
    const recordResult = vi.fn().mockResolvedValue(undefined);
    const sendBatch = vi.fn().mockRejectedValue(new Error("Push service indisponível"));

    await expect(dispatchPendingWebPushNotifications(
      dependencies({ claimEvent, recordResult, sendBatch }),
    )).rejects.toThrow("web push notification events failed");

    expect(claimEvent).toHaveBeenCalledOnce();
  });

  it.each([404, 410])("classifica HTTP %s como subscrição inválida", (status) => {
    expect(webPushOutcomeForStatus(status)).toBe("invalid");
    expect(parseWebPushAttempts([recipients[0]], [{
      installationId: recipients[0].installation_id,
      outcome: webPushOutcomeForStatus(status),
      error: null,
    }])).toEqual({
      successfulInstallationIds: [],
      invalidInstallationIds: [recipients[0].installation_id],
      temporaryInstallationIds: [],
      error: null,
    });
  });

  it.each([408, 429, 500, 503])("classifica HTTP %s como falha temporária", (status) => {
    expect(webPushOutcomeForStatus(status)).toBe("temporary");
  });

  it("regista respostas malformadas para retry", () => {
    expect(parseWebPushAttempts(recipients, [successfulAttempts()[0]])).toEqual({
      successfulInstallationIds: [],
      invalidInstallationIds: [],
      temporaryInstallationIds: recipients.map(({ installation_id }) => installation_id),
      error: "Web push response is invalid",
    });
  });
});

describe("payloads Web Push", () => {
  it("descreve o início de um problema", () => {
    expect(createWebPushNotificationPayload(notificationEvent)).toMatchObject({
      title: "Problemas na Linha Azul",
      body: expect.stringContaining("Circulação condicionada"),
      event: "problem_started",
      tag: "metrolivetime:lisboa:Azul",
      url: "/lisboa/linhas",
    });
  });

  it("descreve a resolução de um problema", () => {
    expect(createWebPushNotificationPayload({
      ...notificationEvent,
      event: "problem_resolved",
      status_text: "ok",
    })).toMatchObject({
      title: "Linha Azul normalizada",
      body: "A circulação na Linha Azul já foi normalizada.",
      event: "problem_resolved",
    });
  });
});

describe("independência dos canais", () => {
  it("executa Web Push quando o Expo falha", async () => {
    const mobile = vi.fn().mockRejectedValue(new Error("Expo indisponível"));
    const webPush = vi.fn().mockResolvedValue(3);

    await expect(dispatchNotificationChannels(mobile, webPush)).resolves.toMatchObject({
      mobile: 0,
      webPush: 3,
      errors: [expect.any(Error)],
    });
    expect(webPush).toHaveBeenCalledOnce();
  });

  it("executa Expo quando Web Push falha", async () => {
    const mobile = vi.fn().mockResolvedValue(2);
    const webPush = vi.fn().mockRejectedValue(new Error("Push service indisponível"));

    await expect(dispatchNotificationChannels(mobile, webPush)).resolves.toMatchObject({
      mobile: 2,
      webPush: 0,
      errors: [expect.any(Error)],
    });
    expect(mobile).toHaveBeenCalledOnce();
  });
});

function dependencies({
  claimEvent = vi.fn().mockResolvedValueOnce(notificationEvent).mockResolvedValue(null),
  recordResult,
  sendBatch,
}: {
  claimEvent?: (claimToken: string) => Promise<ClaimedWebPushEvent | null>;
  recordResult: (id: number, claimToken: string, result: WebPushDeliveryResult) => Promise<void>;
  sendBatch: (
    event: ClaimedWebPushEvent,
    batchRecipients: WebPushRecipient[],
  ) => Promise<WebPushAttemptResult[]>;
}) {
  let claimNumber = 0;
  return {
    claimEvent,
    createClaimToken: () => `claim-${claimNumber += 1}`,
    recordResult,
    sendBatch,
  };
}

function recipient(uuid: string): WebPushRecipient {
  return {
    installation_id: `web-${uuid}`,
    endpoint: `https://fcm.googleapis.com/fcm/send/${uuid}`,
    p256dh: "A".repeat(87),
    auth: "a".repeat(22),
    expiration_time: null,
  };
}

function successfulAttempts(): WebPushAttemptResult[] {
  return recipients.map(({ installation_id }) => successfulAttempt(installation_id));
}

function successfulAttempt(installationId: string): WebPushAttemptResult {
  return { installationId, outcome: "success", error: null };
}

function temporaryAttempt(installationId: string): WebPushAttemptResult {
  return { installationId, outcome: "temporary", error: "Web push HTTP 503" };
}

function emptyDeliveryResult(): WebPushDeliveryResult {
  return {
    successfulInstallationIds: [],
    invalidInstallationIds: [],
    temporaryInstallationIds: [],
    error: null,
  };
}
