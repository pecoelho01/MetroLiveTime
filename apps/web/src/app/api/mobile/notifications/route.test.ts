import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/mobile/notifications/route";
import { saveMobileNotificationPreferences } from "@/server/mobile-notifications";
import { consumeRequestLimit } from "@/server/request-rate-limit";

vi.mock("@/server/mobile-notifications", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/mobile-notifications")>();
  return { ...actual, saveMobileNotificationPreferences: vi.fn() };
});

vi.mock("@/server/request-rate-limit", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/request-rate-limit")>();
  return { ...actual, consumeRequestLimit: vi.fn() };
});

const savePreferencesMock = vi.mocked(saveMobileNotificationPreferences);
const consumeRequestLimitMock = vi.mocked(consumeRequestLimit);
const validBody = {
  deviceId: "device-1234567890abcdef",
  enabled: true,
  expoPushToken: "ExponentPushToken[valid_token-123]",
  subscriptions: ["lisboa:Azul"],
};

describe("POST /api/mobile/notifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    consumeRequestLimitMock.mockReturnValue({ allowed: true, retryAfter: 0 });
  });

  it("guarda preferências válidas", async () => {
    const response = await POST(notificationRequest(validBody));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
    expect(savePreferencesMock).toHaveBeenCalledWith(validBody);
  });

  it("rejeita linhas sem suporte de dados em tempo real", async () => {
    const response = await POST(notificationRequest({
      ...validBody,
      subscriptions: ["porto:A"],
    }));

    expect(response.status).toBe(400);
    expect(savePreferencesMock).not.toHaveBeenCalled();
  });

  it("aplica rate limit", async () => {
    consumeRequestLimitMock.mockReturnValue({ allowed: false, retryAfter: 30 });

    const response = await POST(notificationRequest(validBody));

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("30");
    expect(savePreferencesMock).not.toHaveBeenCalled();
  });

  it("não expõe detalhes de falhas do serviço", async () => {
    savePreferencesMock.mockRejectedValue(Object.assign(
      new Error("database details"),
      { status: 502, payload: { error: "notification_preferences_unavailable" } },
    ));

    const response = await POST(notificationRequest(validBody));

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      error: "notification_preferences_unavailable",
    });
  });
});

function notificationRequest(body: Record<string, unknown>): Request {
  return new Request("https://metrolivetime.pt/api/mobile/notifications", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": crypto.randomUUID(),
    },
    body: JSON.stringify(body),
  });
}
