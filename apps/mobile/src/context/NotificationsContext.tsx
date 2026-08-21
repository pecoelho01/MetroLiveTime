import AsyncStorage from "@react-native-async-storage/async-storage";
import { isRunningInExpoGo } from "expo";
import Constants from "expo-constants";
import * as Device from "expo-device";
import { router } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppState, Linking, Platform } from "react-native";
import { saveNotificationPreferences } from "@/api/client";
import type { NetworkSlug } from "@/api/contracts";
import { useSettings } from "@/context/SettingsContext";
import {
  configureAndroidNotificationChannel,
  isExpoPushToken,
  notificationLineKey,
  notificationRoute,
  requestNotificationPermission,
  resolveExpoProjectId,
  supportsNativeNotifications,
  supportsLineNotifications,
  supportsPushRegistration,
  synchronizeRevokedNotificationPermission,
  type NotificationIdentity,
} from "@/notifications";

const NOTIFICATION_IDENTITY_STORAGE_KEY = "metrolivetime.mobile.notification-identity.v1";

type NotificationPermission = "denied" | "granted" | "undetermined";
type NotificationsModule = typeof import("expo-notifications");
type NotificationResponse = import("expo-notifications").NotificationResponse;

interface NotificationsContextValue {
  available: boolean;
  busy: boolean;
  error: string;
  isLineSubscribed: (network: NetworkSlug, line: string) => boolean;
  notificationsEnabled: boolean;
  permission: NotificationPermission;
  openDeviceSettings: () => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  supportsLineNotifications: (network: NetworkSlug) => boolean;
  toggleLineSubscription: (network: NetworkSlug, line: string) => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);
const nativeNotificationsAvailable = supportsNativeNotifications(
  Platform.OS,
  isRunningInExpoGo(),
);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const {
    loading: settingsLoading,
    notificationLines,
    notificationPermissionPrompted,
    notificationsEnabled,
    updateSettings,
  } = useSettings();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [permission, setPermission] = useState<NotificationPermission>("undetermined");
  const initialized = useRef(false);

  const synchronizePreferences = useCallback(async (
    identity: NotificationIdentity,
    enabled: boolean,
    subscriptions: string[],
  ) => {
    await saveNotificationPreferences({
      ...identity,
      enabled,
      subscriptions,
    });
  }, []);

  const handleRevokedPermission = useCallback(async () => {
    const synchronization = await synchronizeRevokedNotificationPermission({
      disableRegistration: (identity) => (
        synchronizePreferences(identity, false, notificationLines)
      ),
      loadIdentity: loadNotificationIdentity,
      persistDisabledPreference: () => updateSettings({ notificationsEnabled: false }),
    });

    if (!synchronization.serverConfirmed) {
      setError("A permissão foi removida, mas o servidor ainda não confirmou a alteração.");
    } else if (!synchronization.preferenceSaved) {
      setError("As notificações foram desativadas no servidor, mas não no dispositivo.");
    }
  }, [notificationLines, synchronizePreferences, updateSettings]);

  const enableNotifications = useCallback(async () => {
    if (!nativeNotificationsAvailable) {
      setError(notificationUnavailableMessage());
      return;
    }

    setBusy(true);
    setError("");

    try {
      const access = await requestNotificationAccess();
      setPermission(access.permission);

      if (!access.identity) {
        await updateSettings({
          notificationPermissionPrompted: true,
          notificationsEnabled: false,
        });
        setError(access.message);
        return;
      }

      const saved = await updateSettings({
        notificationPermissionPrompted: true,
        notificationsEnabled: true,
      });
      if (!saved) {
        setError("Não foi possível guardar a ativação das notificações neste dispositivo.");
        return;
      }
      await synchronizePreferences(access.identity, true, notificationLines);
    } catch {
      setError("Não foi possível ativar as notificações. Tenta novamente dentro de instantes.");
    } finally {
      setBusy(false);
    }
  }, [notificationLines, synchronizePreferences, updateSettings]);

  const setNotificationsEnabled = useCallback(async (enabled: boolean) => {
    if (enabled) {
      await enableNotifications();
      return;
    }

    setBusy(true);
    setError("");
    try {
      const saved = await updateSettings({ notificationsEnabled: false });
      const identity = await loadNotificationIdentity();
      if (identity) {
        await synchronizePreferences(identity, false, notificationLines);
      }
      if (!saved) {
        setError("O servidor foi atualizado, mas a preferência não ficou guardada no dispositivo.");
      }
    } catch {
      setError("A alteração foi guardada no dispositivo, mas não chegou ao servidor.");
    } finally {
      setBusy(false);
    }
  }, [enableNotifications, notificationLines, synchronizePreferences, updateSettings]);

  const toggleLineSubscription = useCallback(async (network: NetworkSlug, line: string) => {
    if (!notificationsEnabled || !supportsLineNotifications(network)) return;

    const identity = await loadNotificationIdentity();
    if (!identity) {
      setError("Volta a ativar as notificações nas Definições para registar este dispositivo.");
      return;
    }

    const lineKey = notificationLineKey(network, line);
    const nextLines = notificationLines.includes(lineKey)
      ? notificationLines.filter((subscribedLine) => subscribedLine !== lineKey)
      : [...notificationLines, lineKey];

    setBusy(true);
    setError("");
    try {
      const saved = await updateSettings({ notificationLines: nextLines });
      if (!saved) {
        setError("Não foi possível guardar a preferência desta linha.");
        return;
      }
      await synchronizePreferences(identity, true, nextLines);
    } catch {
      setError("A preferência ficou guardada, mas ainda não foi sincronizada com o servidor.");
    } finally {
      setBusy(false);
    }
  }, [notificationLines, notificationsEnabled, synchronizePreferences, updateSettings]);

  useEffect(() => {
    if (settingsLoading || initialized.current) return;
    initialized.current = true;

    if (!nativeNotificationsAvailable) {
      setError(notificationUnavailableMessage());
      return;
    }

    async function initializeNotifications() {
      const currentPermission = await getNotificationPermission();
      setPermission(currentPermission);

      if (!notificationPermissionPrompted) {
        await enableNotifications();
        return;
      }

      if (!notificationsEnabled) {
        const identity = await loadNotificationIdentity();
        if (identity) {
          try {
            await synchronizePreferences(identity, false, notificationLines);
          } catch {
            setError("Não foi possível confirmar a desativação das notificações no servidor.");
          }
        }
        return;
      }
      if (currentPermission !== "granted") {
        await handleRevokedPermission();
        return;
      }

      try {
        const identity = await registerNotificationIdentity();
        await synchronizePreferences(identity, true, notificationLines);
      } catch {
        setError("Não foi possível sincronizar as notificações deste dispositivo.");
      }
    }

    void initializeNotifications();
  }, [
    enableNotifications,
    handleRevokedPermission,
    notificationLines,
    notificationPermissionPrompted,
    notificationsEnabled,
    settingsLoading,
    synchronizePreferences,
  ]);

  useEffect(() => {
    if (settingsLoading || !nativeNotificationsAvailable) return;

    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState !== "active") return;

      async function refreshPermission() {
        const currentPermission = await getNotificationPermission();
        setPermission(currentPermission);
        if (!notificationsEnabled || currentPermission === "granted") return;

        await handleRevokedPermission();
      }

      void refreshPermission();
    });

    return () => subscription.remove();
  }, [
    handleRevokedPermission,
    notificationsEnabled,
    settingsLoading,
  ]);

  useEffect(() => {
    if (!nativeNotificationsAvailable) return;

    let active = true;
    let removeListener: (() => void) | undefined;

    async function configureNotificationHandling() {
      try {
        const notifications = await loadNotificationsModule();
        if (!active) return;

        notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldPlaySound: true,
            shouldSetBadge: false,
            shouldShowBanner: true,
            shouldShowList: true,
          }),
        });
        const subscription = notifications.addNotificationResponseReceivedListener((response) => {
          openNotificationResponse(response, notifications);
        });
        removeListener = () => subscription.remove();

        const lastResponse = notifications.getLastNotificationResponse();
        if (lastResponse) openNotificationResponse(lastResponse, notifications);
      } catch {
        setError("Não foi possível preparar o tratamento das notificações.");
      }
    }

    void configureNotificationHandling();
    return () => {
      active = false;
      removeListener?.();
    };
  }, []);

  const contextValue = useMemo<NotificationsContextValue>(() => ({
    available: nativeNotificationsAvailable,
    busy,
    error,
    isLineSubscribed: (network, line) => (
      notificationLines.includes(notificationLineKey(network, line))
    ),
    notificationsEnabled,
    openDeviceSettings: Linking.openSettings,
    permission,
    setNotificationsEnabled,
    supportsLineNotifications,
    toggleLineSubscription,
  }), [
    busy,
    error,
    notificationLines,
    notificationsEnabled,
    permission,
    setNotificationsEnabled,
    toggleLineSubscription,
  ]);

  return (
    <NotificationsContext.Provider value={contextValue}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const notifications = useContext(NotificationsContext);
  if (!notifications) {
    throw new Error("useNotifications deve ser usado dentro de NotificationsProvider.");
  }
  return notifications;
}

async function requestNotificationAccess(): Promise<{
  identity: NotificationIdentity | null;
  message: string;
  permission: NotificationPermission;
}> {
  if (!nativeNotificationsAvailable) {
    return {
      identity: null,
      message: notificationUnavailableMessage(),
      permission: "denied",
    };
  }

  const notifications = await loadNotificationsModule();
  const finalPermission = await requestNotificationPermission(Platform.OS, notifications);

  if (finalPermission.status !== "granted") {
    return {
      identity: null,
      message: "A permissão foi recusada. Podes autorizá-la nas definições do dispositivo.",
      permission: finalPermission.status,
    };
  }

  if (!supportsPushRegistration(Platform.OS, Device.isDevice)) {
    return {
      identity: null,
      message: "As notificações push exigem um dispositivo físico neste sistema.",
      permission: "granted",
    };
  }

  return {
    identity: await registerNotificationIdentity(notifications),
    message: "",
    permission: "granted",
  };
}

async function registerNotificationIdentity(
  loadedNotifications?: NotificationsModule,
): Promise<NotificationIdentity> {
  const notifications = loadedNotifications ?? await loadNotificationsModule();
  await configureAndroidNotificationChannel(Platform.OS, notifications);

  const projectId = resolveExpoProjectId(
    process.env.EXPO_PUBLIC_EAS_PROJECT_ID,
    Constants.expoConfig?.extra?.eas?.projectId,
    Constants.easConfig?.projectId,
  );
  const pushToken = (await notifications.getExpoPushTokenAsync({ projectId })).data;
  if (!isExpoPushToken(pushToken)) {
    throw new Error("O serviço Expo devolveu um token de notificações inválido.");
  }

  const storedIdentity = await loadNotificationIdentity();
  const identity = {
    deviceId: storedIdentity?.deviceId ?? createDeviceId(),
    expoPushToken: pushToken,
  };
  await AsyncStorage.setItem(NOTIFICATION_IDENTITY_STORAGE_KEY, JSON.stringify(identity));
  return identity;
}

async function loadNotificationIdentity(): Promise<NotificationIdentity | null> {
  const storedIdentity = await AsyncStorage.getItem(NOTIFICATION_IDENTITY_STORAGE_KEY);
  if (!storedIdentity) return null;

  try {
    const identity: unknown = JSON.parse(storedIdentity);
    if (
      typeof identity === "object"
      && identity !== null
      && "deviceId" in identity
      && typeof identity.deviceId === "string"
      && "expoPushToken" in identity
      && typeof identity.expoPushToken === "string"
      && isExpoPushToken(identity.expoPushToken)
    ) {
      return identity as NotificationIdentity;
    }
  } catch {
    await AsyncStorage.removeItem(NOTIFICATION_IDENTITY_STORAGE_KEY);
    return null;
  }

  await AsyncStorage.removeItem(NOTIFICATION_IDENTITY_STORAGE_KEY);
  return null;
}

async function getNotificationPermission(): Promise<NotificationPermission> {
  if (!nativeNotificationsAvailable) return "denied";
  const notifications = await loadNotificationsModule();
  const permission = await notifications.getPermissionsAsync();
  return permission.status;
}

function createDeviceId(): string {
  const randomPart = Array.from({ length: 4 }, () => (
    Math.random().toString(36).slice(2, 12)
  )).join("");
  return `${Date.now().toString(36)}-${randomPart}`;
}

function openNotificationResponse(
  response: NotificationResponse,
  notifications: NotificationsModule,
) {
  const route = notificationRoute(response.notification.request.content.data);
  if (!route) return;

  setTimeout(() => {
    router.push(route);
    notifications.clearLastNotificationResponse();
  }, 0);
}

async function loadNotificationsModule(): Promise<NotificationsModule> {
  if (!nativeNotificationsAvailable) {
    throw new Error(notificationUnavailableMessage());
  }
  return import("expo-notifications");
}

function notificationUnavailableMessage(): string {
  return Platform.OS === "android" && isRunningInExpoGo()
    ? "As notificações push exigem um development build no Android. A app continua disponível no Expo Go."
    : "As notificações de linhas estão disponíveis nas aplicações iOS e Android.";
}
