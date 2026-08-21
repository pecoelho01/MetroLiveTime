import { describe, expect, it, vi } from "vitest";
import {
  parseMobileNotificationPreferences,
  saveMobileNotificationPreferences,
} from "@/server/mobile-notifications";

const validPreferences = {
  deviceId: "device-1234567890abcdef",
  enabled: true,
  expoPushToken: "ExponentPushToken[valid_token-123]",
  subscriptions: ["lisboa:Azul", "lisboa:Verde"],
};

describe("preferências de notificações móveis", () => {
  it("valida e remove subscrições duplicadas", () => {
    expect(parseMobileNotificationPreferences({
      ...validPreferences,
      subscriptions: ["lisboa:Azul", "lisboa:Azul"],
    })).toEqual({
      ...validPreferences,
      subscriptions: ["lisboa:Azul"],
    });
  });

  it.each([
    { ...validPreferences, deviceId: "short" },
    { ...validPreferences, enabled: "yes" },
    { ...validPreferences, expoPushToken: "fcm-token" },
    { ...validPreferences, subscriptions: ["porto:A"] },
    { ...validPreferences, subscriptions: "lisboa:Azul" },
  ])("rejeita um pedido inválido", (requestBody) => {
    expect(() => parseMobileNotificationPreferences(requestBody)).toThrow(
      "As preferências de notificações são inválidas.",
    );
  });

  it("envia apenas os dados validados para o RPC Supabase", async () => {
    const request = vi.fn().mockResolvedValue({ ok: true, status: 204, text: "" });

    await saveMobileNotificationPreferences(validPreferences, {
      environment: {
        NODE_ENV: "test",
        SUPABASE_URL: "https://project.supabase.co/",
        SUPABASE_SECRET_KEY: "server-secret",
      },
      request,
    });

    expect(request).toHaveBeenCalledWith(
      "https://project.supabase.co/rest/v1/rpc/set_mobile_notification_preferences",
      expect.objectContaining({
        body: JSON.stringify({
          notification_device_id: validPreferences.deviceId,
          notification_enabled: true,
          notification_expo_push_token: validPreferences.expoPushToken,
          notification_subscriptions: validPreferences.subscriptions,
        }),
        method: "POST",
      }),
    );
  });

  it("trata explicitamente uma falha do Supabase", async () => {
    await expect(saveMobileNotificationPreferences(validPreferences, {
      environment: {
        NODE_ENV: "test",
        SUPABASE_URL: "https://project.supabase.co",
        SUPABASE_SECRET_KEY: "server-secret",
      },
      request: vi.fn().mockResolvedValue({ ok: false, status: 503, text: "unavailable" }),
    })).rejects.toMatchObject({
      status: 502,
      payload: { error: "notification_preferences_unavailable" },
    });
  });
});
