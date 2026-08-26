import { describe, expect, it, vi } from "vitest";
import {
  parseWebPushNotificationPreferences,
  parseWebPushSubscriptionRemoval,
  removeWebPushNotificationSubscription,
  saveWebPushNotificationPreferences,
} from "@/server/web-push-notifications";

const installationId = "web-123e4567-e89b-42d3-a456-426614174000";

describe("validação de preferências Web Push", () => {
  it("aceita uma subscrição de Lisboa e elimina linhas duplicadas", () => {
    expect(parseWebPushNotificationPreferences(validPreferences({
      lines: ["Azul", "Azul", "Verde"],
    }))).toMatchObject({
      installationId,
      network: "lisboa",
      lines: ["Azul", "Verde"],
    });
  });

  it.each([
    ["rede desconhecida", { network: "madrid" }, "unsupported_notification_network"],
    ["Porto sem estado real", { network: "porto", lines: ["A"] }, "unsupported_notification_network"],
    ["linha inválida", { lines: ["Roxa"] }, "invalid_notification_lines"],
    ["demasiadas linhas", { lines: ["Azul", "Amarela", "Verde", "Vermelha", "Roxa"] }, "invalid_notification_lines"],
  ])("rejeita %s", (_label, changes, expectedError) => {
    expect(() => parseWebPushNotificationPreferences(validPreferences(changes)))
      .toThrow(expect.objectContaining({
        payload: expect.objectContaining({ error: expectedError }),
      }));
  });

  it.each([
    ["endpoint HTTP", { subscription: subscription({ endpoint: "http://push.example/id" }) }],
    ["endpoint com credenciais", { subscription: subscription({ endpoint: "https://user:pass@push.example/id" }) }],
    ["p256dh curto", { subscription: subscription({ keys: { auth: "a".repeat(22), p256dh: "short" } }) }],
    ["payload inesperado", { unexpected: true }],
    ["identificador inválido", { installationId: "browser" }],
  ])("rejeita %s", (_label, changes) => {
    expect(() => parseWebPushNotificationPreferences(validPreferences(changes)))
      .toThrow("preferências Web Push são inválidas");
  });

  it("valida estritamente pedidos de remoção", () => {
    expect(parseWebPushSubscriptionRemoval({ installationId })).toEqual({ installationId });
    expect(() => parseWebPushSubscriptionRemoval({ installationId, endpoint: "secret" }))
      .toThrow("preferências Web Push são inválidas");
  });
});

describe("persistência server-only de Web Push", () => {
  it("envia a subscrição apenas para o RPC protegido", async () => {
    const request = vi.fn().mockResolvedValue({ ok: true, status: 200, text: "" });
    const preferences = parseWebPushNotificationPreferences(validPreferences());

    await saveWebPushNotificationPreferences(preferences, {
      environment: {
        NODE_ENV: "test",
        SUPABASE_URL: "https://project.supabase.co/",
        SUPABASE_SECRET_KEY: "server-secret",
      },
      request,
    });

    expect(request).toHaveBeenCalledWith(
      "https://project.supabase.co/rest/v1/rpc/set_web_push_notification_preferences",
      expect.objectContaining({ method: "POST", timeout: 10_000 }),
    );
    const requestOptions = request.mock.calls[0][1];
    expect(JSON.parse(requestOptions.body)).toMatchObject({
      notification_installation_id: installationId,
      notification_endpoint: "https://push.example/subscription",
      notification_lines: ["Azul"],
    });
  });

  it("remove apenas pelo identificador anónimo", async () => {
    const request = vi.fn().mockResolvedValue({ ok: true, status: 200, text: "" });
    await removeWebPushNotificationSubscription(installationId, {
      environment: {
        NODE_ENV: "test",
        SUPABASE_URL: "https://project.supabase.co",
        SUPABASE_SECRET_KEY: "server-secret",
      },
      request,
    });

    const requestOptions = request.mock.calls[0][1];
    expect(JSON.parse(requestOptions.body)).toEqual({
      notification_installation_id: installationId,
    });
  });

  it("não expõe detalhes upstream quando o RPC falha", async () => {
    await expect(saveWebPushNotificationPreferences(
      parseWebPushNotificationPreferences(validPreferences()),
      {
        environment: {
          NODE_ENV: "test",
          SUPABASE_URL: "https://project.supabase.co",
          SUPABASE_SECRET_KEY: "server-secret",
        },
        request: vi.fn().mockResolvedValue({ ok: false, status: 500, text: "endpoint secret" }),
      },
    )).rejects.toMatchObject({
      status: 502,
      payload: { error: "web_push_preferences_unavailable" },
    });
  });
});

function validPreferences(changes: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    installationId,
    enabled: true,
    network: "lisboa",
    lines: ["Azul"],
    subscription: subscription(),
    ...changes,
  };
}

function subscription(changes: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    endpoint: "https://push.example/subscription",
    expirationTime: null,
    keys: {
      auth: "a".repeat(22),
      p256dh: "A".repeat(87),
    },
    ...changes,
  };
}
