import type { NetworkSlug } from "@/api/contracts";

export const NOTIFICATION_NETWORK: NetworkSlug = "lisboa";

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
