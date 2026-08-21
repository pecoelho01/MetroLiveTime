import { describe, expect, it, vi } from "vitest";
import {
  ANDROID_NOTIFICATION_CHANNEL,
  isExpoPushToken,
  notificationLineKey,
  notificationRoute,
  requestNotificationPermission,
  resolveExpoProjectId,
  supportsNativeNotifications,
  supportsLineNotifications,
  supportsPushRegistration,
  synchronizeRevokedNotificationPermission,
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

  it("cria o canal Android antes de pedir permissão", async () => {
    const calls: string[] = [];
    const notifications = {
      AndroidImportance: { DEFAULT: 3 },
      getPermissionsAsync: vi.fn(async () => {
        calls.push("get-permission");
        return { status: "undetermined" as const };
      }),
      requestPermissionsAsync: vi.fn(async () => {
        calls.push("request-permission");
        return { status: "granted" as const };
      }),
      setNotificationChannelAsync: vi.fn(async (channelId: string) => {
        calls.push(`channel:${channelId}`);
      }),
    };

    await expect(requestNotificationPermission("android", notifications))
      .resolves.toEqual({ status: "granted" });
    expect(calls).toEqual([
      `channel:${ANDROID_NOTIFICATION_CHANNEL}`,
      "get-permission",
      "request-permission",
    ]);
    expect(notifications.setNotificationChannelAsync).toHaveBeenCalledWith(
      ANDROID_NOTIFICATION_CHANNEL,
      { importance: 3, name: "Estado das linhas" },
    );
  });

  it("não cria um canal no iOS", async () => {
    const setNotificationChannelAsync = vi.fn().mockResolvedValue(undefined);
    const notifications = {
      AndroidImportance: { DEFAULT: 3 },
      getPermissionsAsync: vi.fn().mockResolvedValue({ status: "granted" as const }),
      requestPermissionsAsync: vi.fn(),
      setNotificationChannelAsync,
    };

    await requestNotificationPermission("ios", notifications);

    expect(setNotificationChannelAsync).not.toHaveBeenCalled();
    expect(notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  it("desativa o registo remoto mesmo quando guardar a preferência falha", async () => {
    const identity = {
      deviceId: "device-identifier-1234",
      expoPushToken: "ExponentPushToken[valid-token]",
    };
    const disableRegistration = vi.fn().mockResolvedValue(undefined);

    await expect(synchronizeRevokedNotificationPermission({
      disableRegistration,
      loadIdentity: vi.fn().mockResolvedValue(identity),
      persistDisabledPreference: vi.fn().mockRejectedValue(new Error("AsyncStorage failed")),
    })).resolves.toEqual({ preferenceSaved: false, serverConfirmed: true });

    expect(disableRegistration).toHaveBeenCalledWith(identity);
  });

  it("indica quando o servidor não confirma a revogação", async () => {
    await expect(synchronizeRevokedNotificationPermission({
      disableRegistration: vi.fn().mockRejectedValue(new Error("HTTP 503")),
      loadIdentity: vi.fn().mockResolvedValue({
        deviceId: "device-identifier-1234",
        expoPushToken: "ExponentPushToken[valid-token]",
      }),
      persistDisabledPreference: vi.fn().mockResolvedValue(true),
    })).resolves.toEqual({ preferenceSaved: true, serverConfirmed: false });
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
