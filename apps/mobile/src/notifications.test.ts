import { describe, expect, it } from "vitest";
import {
  isExpoPushToken,
  notificationLineKey,
  notificationRoute,
  resolveExpoProjectId,
  supportsNativeNotifications,
  supportsLineNotifications,
  supportsPushRegistration,
} from "./notifications";

describe("notificações de linhas", () => {
  it("cria uma chave estável por rede e linha", () => {
    expect(notificationLineKey("lisboa", "Azul")).toBe("lisboa:Azul");
  });

  it("restringe os alertas à rede com estado em tempo real", () => {
    expect(supportsLineNotifications("lisboa")).toBe(true);
    expect(supportsLineNotifications("porto")).toBe(false);
  });

  it("não carrega notificações nativas no Expo Go Android", () => {
    expect(supportsNativeNotifications("android", true)).toBe(false);
    expect(supportsNativeNotifications("android", false)).toBe(true);
    expect(supportsNativeNotifications("ios", true)).toBe(true);
    expect(supportsNativeNotifications("web", false)).toBe(false);
  });

  it("permite registar push num emulador Android", () => {
    expect(supportsPushRegistration("android", false)).toBe(true);
    expect(supportsPushRegistration("ios", false)).toBe(false);
    expect(supportsPushRegistration("ios", true)).toBe(true);
  });

  it("resolve o identificador EAS pela configuração disponível", () => {
    expect(resolveExpoProjectId(" environment-id ", "config-id", "eas-id"))
      .toBe("environment-id");
    expect(resolveExpoProjectId(undefined, " config-id ", "eas-id"))
      .toBe("config-id");
    expect(resolveExpoProjectId(undefined, undefined, " eas-id ")).toBe("eas-id");
    expect(() => resolveExpoProjectId(undefined, "", undefined))
      .toThrow("O projeto EAS não está configurado");
  });

  it.each(["problem_started", "problem_resolved"])(
    "abre o separador Linhas para o evento %s",
    (event) => {
      expect(notificationRoute({ network: "lisboa", event })).toEqual({
        pathname: "/[network]/lines",
        params: { network: "lisboa" },
      });
    },
  );

  it("ignora payloads desconhecidos ou de outra rede", () => {
    expect(notificationRoute({ network: "porto", event: "problem_started" })).toBeNull();
    expect(notificationRoute({ network: "lisboa", event: "unknown" })).toBeNull();
    expect(notificationRoute(null)).toBeNull();
  });

  it("valida tokens Expo antes de os enviar para o servidor", () => {
    expect(isExpoPushToken("ExponentPushToken[valid-token_123]")).toBe(true);
    expect(isExpoPushToken("ExpoPushToken[valid-token-123]")).toBe(true);
    expect(isExpoPushToken("fcm-token")).toBe(false);
  });
});
