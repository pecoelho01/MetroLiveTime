"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  browserWebPushSupport,
  clearWebPushPreferences,
  createWebPushInstallationId,
  currentWebPushPermission,
  deleteWebPushSubscription,
  disableWebPush,
  loadWebPushPreferences,
  requestWebPushSubscription,
  saveWebPushPreferences,
  synchronizeWebPushPreferences,
  unsubscribeWebPush,
  waitForReadyServiceWorker,
  type StoredWebPushPreferences,
  type WebPushPermission,
} from "@/app/(metro)/[network]/lib/web-push";
import type { NetworkConfig } from "@/app/lib/metro/types";

interface WebPushContextValue {
  available: boolean;
  busy: boolean;
  enabled: boolean;
  error: string;
  hasPreferences: boolean;
  isLineSelected: (line: string) => boolean;
  permission: WebPushPermission;
  removeSubscription: () => Promise<void>;
  requiresHomeScreenInstallation: boolean;
  selectedLines: string[];
  setEnabled: (enabled: boolean) => Promise<void>;
  toggleLine: (line: string) => Promise<void>;
}

const WebPushContext = createContext<WebPushContextValue | null>(null);
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_WEB_PUSH_VAPID_PUBLIC_KEY || "";

export function WebPushProvider({
  children,
  network,
}: {
  children: ReactNode;
  network: NetworkConfig;
}) {
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(true);
  const [enabled, setEnabledState] = useState(false);
  const [error, setError] = useState("");
  const [permission, setPermission] = useState<WebPushPermission>("unsupported");
  const [preferences, setPreferences] = useState<StoredWebPushPreferences | null>(null);
  const [requiresHomeScreenInstallation, setRequiresHomeScreenInstallation] = useState(false);

  const supportsNetworkNotifications = network.dataMode === "live";

  useEffect(() => {
    let active = true;

    async function initialize() {
      const support = browserWebPushSupport();
      if (!active) return;

      setAvailable(support.supported && supportsNetworkNotifications);
      setRequiresHomeScreenInstallation(support.requiresHomeScreenInstallation);
      setPermission(currentWebPushPermission());

      try {
        const storedPreferences = loadWebPushPreferences(localStorage, network);
        if (!active) return;

        setPreferences(storedPreferences);
        setEnabledState(Boolean(storedPreferences?.enabled));

        if (storedPreferences?.enabled && currentWebPushPermission() !== "granted") {
          const registration = await readyServiceWorkerIfAvailable();
          const disabledPreferences = registration
            ? await disableWebPush(storedPreferences, registration)
            : { ...storedPreferences, enabled: false };
          if (!registration) {
            await deleteWebPushSubscription(storedPreferences.installationId);
          }
          saveWebPushPreferences(localStorage, disabledPreferences);
          if (!active) return;

          setPreferences(disabledPreferences);
          setEnabledState(false);
          setError("A permissão deixou de estar ativa. As notificações foram desativadas.");
          return;
        }

        if (
          support.supported
          && supportsNetworkNotifications
          && storedPreferences?.enabled
          && Notification.permission === "granted"
        ) {
          const registration = await waitForReadyServiceWorker(navigator.serviceWorker);
          const subscription = await registration.pushManager.getSubscription();
          if (!active) return;

          if (subscription) {
            await synchronizeWebPushPreferences(storedPreferences, subscription);
          } else {
            const disabledPreferences = { ...storedPreferences, enabled: false };
            await deleteWebPushSubscription(storedPreferences.installationId);
            saveWebPushPreferences(localStorage, disabledPreferences);
            setPreferences(disabledPreferences);
            setEnabledState(false);
            setError("A subscrição deste browser deixou de existir. Volta a ativar as notificações.");
          }
        }
      } catch (initializationError) {
        if (active) setError(errorMessage(initializationError));
      } finally {
        if (active) setBusy(false);
      }
    }

    void initialize();
    return () => {
      active = false;
    };
  }, [network, supportsNetworkNotifications]);

  const enableNotifications = useCallback(async () => {
    if (!available) {
      setError("As notificações Web Push não estão disponíveis neste browser ou nesta rede.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const installationId = preferences?.installationId ?? createWebPushInstallationId();
      const pendingPreferences: StoredWebPushPreferences = preferences ?? {
        installationId,
        enabled: false,
        network: network.slug,
        lines: [],
      };
      saveWebPushPreferences(localStorage, pendingPreferences);

      const registration = await waitForReadyServiceWorker(navigator.serviceWorker);
      const subscription = await requestWebPushSubscription({
        registration,
        vapidPublicKey: VAPID_PUBLIC_KEY,
      });
      const enabledPreferences = { ...pendingPreferences, enabled: true };
      await synchronizeWebPushPreferences(enabledPreferences, subscription);
      saveWebPushPreferences(localStorage, enabledPreferences);

      setPreferences(enabledPreferences);
      setEnabledState(true);
      setPermission(Notification.permission);
    } catch (activationError) {
      setPermission(currentWebPushPermission());
      setError(errorMessage(activationError));
    } finally {
      setBusy(false);
    }
  }, [available, network.slug, preferences]);

  const disableNotifications = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const registration = await readyServiceWorkerIfAvailable();

      if (preferences) {
        const disabledPreferences = registration
          ? await disableWebPush(preferences, registration)
          : { ...preferences, enabled: false };
        if (!registration) await deleteWebPushSubscription(preferences.installationId);
        saveWebPushPreferences(localStorage, disabledPreferences);
        setPreferences(disabledPreferences);
      }
      setEnabledState(false);
    } catch (disableError) {
      setError(errorMessage(disableError));
    } finally {
      setBusy(false);
    }
  }, [preferences]);

  const setNotificationsEnabled = useCallback(async (nextEnabled: boolean) => {
    if (nextEnabled) {
      await enableNotifications();
    } else {
      await disableNotifications();
    }
  }, [disableNotifications, enableNotifications]);

  const toggleLine = useCallback(async (line: string) => {
    if (!enabled || !preferences || !network.statusLines.includes(line)) {
      setError("Ativa primeiro as notificações nas Definições.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const registration = await waitForReadyServiceWorker(navigator.serviceWorker);
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        throw new Error("A subscrição deste browser deixou de existir. Volta a ativar as notificações.");
      }

      const lines = preferences.lines.includes(line)
        ? preferences.lines.filter((selectedLine) => selectedLine !== line)
        : [...preferences.lines, line];
      const nextPreferences = { ...preferences, lines };
      await synchronizeWebPushPreferences(nextPreferences, subscription);
      saveWebPushPreferences(localStorage, nextPreferences);
      setPreferences(nextPreferences);
    } catch (lineError) {
      setError(errorMessage(lineError));
    } finally {
      setBusy(false);
    }
  }, [enabled, network.statusLines, preferences]);

  const removeSubscription = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const registration = await readyServiceWorkerIfAvailable();
      if (preferences) await deleteWebPushSubscription(preferences.installationId);
      if (registration) await unsubscribeWebPush(registration);
      clearWebPushPreferences(localStorage);

      setPreferences(null);
      setEnabledState(false);
    } catch (removalError) {
      setError(errorMessage(removalError));
    } finally {
      setBusy(false);
    }
  }, [preferences]);

  const selectedLines = useMemo(() => preferences?.lines ?? [], [preferences]);
  const contextValue = useMemo<WebPushContextValue>(() => ({
    available,
    busy,
    enabled,
    error,
    hasPreferences: preferences !== null,
    isLineSelected: (line) => selectedLines.includes(line),
    permission,
    removeSubscription,
    requiresHomeScreenInstallation,
    selectedLines,
    setEnabled: setNotificationsEnabled,
    toggleLine,
  }), [
    available,
    busy,
    enabled,
    error,
    permission,
    preferences,
    removeSubscription,
    requiresHomeScreenInstallation,
    selectedLines,
    setNotificationsEnabled,
    toggleLine,
  ]);

  return (
    <WebPushContext.Provider value={contextValue}>
      {children}
    </WebPushContext.Provider>
  );
}

export function useWebPush(): WebPushContextValue {
  const webPush = useContext(WebPushContext);
  if (!webPush) throw new Error("useWebPush deve ser usado dentro de WebPushProvider.");
  return webPush;
}

function errorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : "Não foi possível concluir a operação de notificações.";
}

async function readyServiceWorkerIfAvailable(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;

  const registration = await waitForReadyServiceWorker(navigator.serviceWorker);
  return registration.pushManager ? registration : null;
}
