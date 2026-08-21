import type { NetworkSlug } from "@/api/contracts";

export const NOTIFICATION_NETWORK: NetworkSlug = "lisboa";
export const ANDROID_NOTIFICATION_CHANNEL = "line-status";

export interface NotificationIdentity {
  deviceId: string;
  expoPushToken: string;
}

type NotificationPermissionStatus = "denied" | "granted" | "undetermined";

interface NotificationPermissionModule {
  AndroidImportance: { DEFAULT: number };
  getPermissionsAsync: () => Promise<{ status: NotificationPermissionStatus }>;
  requestPermissionsAsync: () => Promise<{ status: NotificationPermissionStatus }>;
  setNotificationChannelAsync: (
    channelId: string,
    channel: { importance: number; name: string; sound: string },
  ) => Promise<unknown>;
}

export function notificationLineKey(network: NetworkSlug, line: string): string {
  return `${network}:${line}`;
}

export function supportsLineNotifications(network: NetworkSlug): boolean {
  return network === NOTIFICATION_NETWORK;
}

export function supportsNativeNotifications(
  platform: string,
  runningInExpoGo: boolean,
): boolean {
  if (platform === "web") return false;
  return platform !== "android" || !runningInExpoGo;
}

export function supportsPushRegistration(
  platform: string,
  physicalDevice: boolean,
): boolean {
  return platform === "android" || physicalDevice;
}

export async function configureAndroidNotificationChannel(
  platform: string,
  notifications: NotificationPermissionModule,
): Promise<void> {
  if (platform !== "android") return;

  await notifications.setNotificationChannelAsync(ANDROID_NOTIFICATION_CHANNEL, {
    importance: notifications.AndroidImportance.DEFAULT,
    name: "Estado das linhas",
    sound: "default",
  });
}

export async function requestNotificationPermission(
  platform: string,
  notifications: NotificationPermissionModule,
): Promise<{ status: NotificationPermissionStatus }> {
  await configureAndroidNotificationChannel(platform, notifications);
  const existingPermission = await notifications.getPermissionsAsync();
  if (existingPermission.status === "granted") return existingPermission;
  return notifications.requestPermissionsAsync();
}

export async function synchronizeRevokedNotificationPermission({
  disableRegistration,
  loadIdentity,
  persistDisabledPreference,
}: {
  disableRegistration: (identity: NotificationIdentity) => Promise<void>;
  loadIdentity: () => Promise<NotificationIdentity | null>;
  persistDisabledPreference: () => Promise<boolean>;
}): Promise<{ preferenceSaved: boolean; serverConfirmed: boolean }> {
  let preferenceSaved = false;
  try {
    preferenceSaved = await persistDisabledPreference();
  } catch {
    preferenceSaved = false;
  }

  let identity: NotificationIdentity | null;
  try {
    identity = await loadIdentity();
  } catch {
    return { preferenceSaved, serverConfirmed: false };
  }
  if (!identity) return { preferenceSaved, serverConfirmed: true };

  try {
    await disableRegistration(identity);
    return { preferenceSaved, serverConfirmed: true };
  } catch {
    return { preferenceSaved, serverConfirmed: false };
  }
}

export function resolveExpoProjectId(
  environmentProjectId: unknown,
  expoConfigProjectId: unknown,
  easConfigProjectId: unknown,
): string {
  const candidates = [environmentProjectId, expoConfigProjectId, easConfigProjectId];
  const projectId = candidates.find((candidate) => (
    typeof candidate === "string" && candidate.trim().length > 0
  ));

  if (typeof projectId !== "string") {
    throw new Error("O projeto EAS não está configurado para obter tokens de notificações.");
  }

  return projectId.trim();
}

export function notificationRoute(data: unknown): {
  pathname: "/[network]/lines";
  params: { network: NetworkSlug };
} | null {
  if (!isRecord(data) || data.network !== NOTIFICATION_NETWORK) return null;
  if (data.event !== "problem_started" && data.event !== "problem_resolved") return null;

  return {
    pathname: "/[network]/lines",
    params: { network: NOTIFICATION_NETWORK },
  };
}

export function isExpoPushToken(pushToken: string): boolean {
  return /^(Exponent|Expo)PushToken\[[A-Za-z0-9_-]+\]$/.test(pushToken);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
