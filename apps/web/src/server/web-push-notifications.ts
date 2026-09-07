import { getNetworkBySlug } from "@/app/lib/metro/config";
import type { NetworkSlug } from "@/app/lib/metro/types";
import {
  createHttpError,
  requestText,
  type ExternalRequestOptions,
} from "@/server/http";

const SET_WEB_PUSH_PREFERENCES_RPC = "set_web_push_notification_preferences";
const DELETE_WEB_PUSH_SUBSCRIPTION_RPC = "delete_web_push_notification_subscription";
const INSTALLATION_ID_PATTERN = /^web-[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SUBSCRIPTION_KEY_PATTERN = /^[A-Za-z0-9_-]+$/;
const MAXIMUM_ENDPOINT_LENGTH = 2_048;
const MAXIMUM_KEY_LENGTH = 180;

type RequestFunction = (
  url: string,
  options?: ExternalRequestOptions,
) => ReturnType<typeof requestText>;

export interface WebPushNotificationPreferences {
  installationId: string;
  enabled: boolean;
  network: NetworkSlug;
  lines: string[];
  subscription: {
    endpoint: string;
    expirationTime: number | null;
    keys: {
      auth: string;
      p256dh: string;
    };
  };
}

export function parseWebPushNotificationPreferences(
  requestBody: Record<string, unknown>,
): WebPushNotificationPreferences {
  requireOnlyKeys(requestBody, ["installationId", "enabled", "network", "lines", "subscription"]);
  const { installationId, enabled, network, lines, subscription } = requestBody;
  if (
    typeof installationId !== "string"
    || !INSTALLATION_ID_PATTERN.test(installationId)
    || typeof enabled !== "boolean"
    || typeof network !== "string"
    || !Array.isArray(lines)
  ) {
    throw invalidPreferencesError();
  }

  const networkConfig = getNetworkBySlug(network);
  if (!networkConfig || networkConfig.dataMode !== "live") {
    throw createHttpError("Esta rede não suporta alertas de estado em tempo real.", 400, {
      error: "unsupported_notification_network",
      message: "Esta rede não suporta alertas de estado em tempo real.",
    });
  }
  if (
    lines.length > networkConfig.statusLines.length
    || !lines.every((line) => typeof line === "string" && networkConfig.statusLines.includes(line))
  ) {
    throw createHttpError("A seleção de linhas é inválida.", 400, {
      error: "invalid_notification_lines",
      message: "A seleção de linhas é inválida.",
    });
  }

  const parsedSubscription = parseSubscription(subscription);
  return {
    installationId,
    enabled,
    network: networkConfig.slug,
    lines: [...new Set(lines as string[])],
    subscription: parsedSubscription,
  };
}

export function parseWebPushSubscriptionRemoval(
  requestBody: Record<string, unknown>,
): { installationId: string } {
  requireOnlyKeys(requestBody, ["installationId"]);
  const installationId = requestBody.installationId;
  if (typeof installationId !== "string" || !INSTALLATION_ID_PATTERN.test(installationId)) {
    throw invalidPreferencesError();
  }
  return { installationId };
}

export async function saveWebPushNotificationPreferences(
  preferences: WebPushNotificationPreferences,
  dependencies: {
    environment?: NodeJS.ProcessEnv;
    request?: RequestFunction;
  } = {},
): Promise<void> {
  await callWebPushRpc(
    SET_WEB_PUSH_PREFERENCES_RPC,
    {
      notification_installation_id: preferences.installationId,
      notification_enabled: preferences.enabled,
      notification_network: preferences.network,
      notification_lines: preferences.lines,
      notification_endpoint: preferences.subscription.endpoint,
      notification_p256dh: preferences.subscription.keys.p256dh,
      notification_auth: preferences.subscription.keys.auth,
      notification_expiration_time: preferences.subscription.expirationTime === null
        ? null
        : new Date(preferences.subscription.expirationTime).toISOString(),
    },
    dependencies,
  );
}

export async function removeWebPushNotificationSubscription(
  installationId: string,
  dependencies: {
    environment?: NodeJS.ProcessEnv;
    request?: RequestFunction;
  } = {},
): Promise<void> {
  await callWebPushRpc(
    DELETE_WEB_PUSH_SUBSCRIPTION_RPC,
    { notification_installation_id: installationId },
    dependencies,
  );
}

function parseSubscription(subscription: unknown): WebPushNotificationPreferences["subscription"] {
  if (typeof subscription !== "object" || subscription === null || Array.isArray(subscription)) {
    throw invalidPreferencesError();
  }
  const subscriptionRecord = subscription as Record<string, unknown>;
  requireOnlyKeys(subscriptionRecord, ["endpoint", "expirationTime", "keys"]);

  const { endpoint, expirationTime, keys } = subscriptionRecord;
  if (
    typeof endpoint !== "string"
    || endpoint.length < 12
    || endpoint.length > MAXIMUM_ENDPOINT_LENGTH
    || (expirationTime !== null && (
      typeof expirationTime !== "number"
      || !Number.isFinite(expirationTime)
      || expirationTime < 0
      || expirationTime > 8_640_000_000_000_000
    ))
    || typeof keys !== "object"
    || keys === null
    || Array.isArray(keys)
  ) {
    throw invalidPreferencesError();
  }

  let endpointUrl: URL;
  try {
    endpointUrl = new URL(endpoint);
  } catch {
    throw invalidPreferencesError();
  }
  if (!isSupportedPushServiceEndpoint(endpointUrl)) {
    throw invalidPreferencesError();
  }

  const keyRecord = keys as Record<string, unknown>;
  requireOnlyKeys(keyRecord, ["auth", "p256dh"]);
  const { auth, p256dh } = keyRecord;
  if (!isSubscriptionKey(auth, 16) || !isSubscriptionKey(p256dh, 64)) {
    throw invalidPreferencesError();
  }

  return {
    endpoint: endpointUrl.toString(),
    expirationTime,
    keys: { auth, p256dh },
  };
}

export function isSupportedPushServiceEndpoint(endpoint: URL): boolean {
  const hostname = endpoint.hostname.toLowerCase();
  if (
    endpoint.protocol !== "https:"
    || endpoint.username
    || endpoint.password
    || endpoint.hash
    || (endpoint.port && endpoint.port !== "443")
  ) {
    return false;
  }

  if (hostname === "fcm.googleapis.com") {
    return !endpoint.search && (
      hasPathToken(endpoint.pathname, "/fcm/send/")
      || hasPathToken(endpoint.pathname, "/wp/")
    );
  }
  if (
    hostname === "push.services.mozilla.com"
    || hostname === "updates.push.services.mozilla.com"
  ) {
    return !endpoint.search && hasPathToken(endpoint.pathname, "/wpush/");
  }
  if (hostname === "web.push.apple.com") {
    return !endpoint.search && endpoint.pathname.length > 1;
  }
  if (/^[a-z0-9-]+\.notify\.windows\.com$/.test(hostname)) {
    const searchParameters = [...endpoint.searchParams];
    return endpoint.pathname === "/w/"
      && searchParameters.length === 1
      && searchParameters[0][0] === "token"
      && searchParameters[0][1].length > 0;
  }
  return false;
}

function hasPathToken(pathname: string, prefix: string): boolean {
  return pathname.startsWith(prefix) && pathname.length > prefix.length;
}

function isSubscriptionKey(key: unknown, minimumLength: number): key is string {
  return typeof key === "string"
    && key.length >= minimumLength
    && key.length <= MAXIMUM_KEY_LENGTH
    && SUBSCRIPTION_KEY_PATTERN.test(key);
}

function requireOnlyKeys(record: Record<string, unknown>, allowedKeys: string[]): void {
  if (Object.keys(record).some((key) => !allowedKeys.includes(key))) {
    throw invalidPreferencesError();
  }
}

function invalidPreferencesError() {
  return createHttpError("As preferências Web Push são inválidas.", 400, {
    error: "invalid_web_push_preferences",
    message: "As preferências Web Push são inválidas.",
  });
}

async function callWebPushRpc(
  rpcName: string,
  body: Record<string, unknown>,
  {
    environment = process.env,
    request = requestText,
  }: {
    environment?: NodeJS.ProcessEnv;
    request?: RequestFunction;
  },
): Promise<void> {
  const { key, url } = webPushSupabaseConfiguration(environment);
  const response = await request(`${url}/rest/v1/rpc/${rpcName}`, {
    method: "POST",
    headers: {
      accept: "application/json",
      apikey: key,
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
    timeout: 10_000,
  });
  if (!response.ok) {
    throw createHttpError("Não foi possível atualizar as notificações.", 502, {
      error: "web_push_preferences_unavailable",
      message: "Não foi possível atualizar as notificações.",
    });
  }
}

function webPushSupabaseConfiguration(environment: NodeJS.ProcessEnv) {
  const url = String(environment.SUPABASE_URL || "").replace(/\/$/, "");
  const key = environment.SUPABASE_SECRET_KEY || environment.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw createHttpError("O serviço de notificações ainda não está configurado.", 503, {
      error: "missing_web_push_config",
      message: "O serviço de notificações ainda não está configurado.",
    });
  }
  return { key, url };
}
