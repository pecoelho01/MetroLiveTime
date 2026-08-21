import {
  createHttpError,
  requestText,
  type ExternalRequestOptions,
} from "@/server/http";

const NOTIFICATION_PREFERENCES_RPC = "set_mobile_notification_preferences";
const EXPO_PUSH_TOKEN_PATTERN = /^(Exponent|Expo)PushToken\[[A-Za-z0-9_-]+\]$/;
const DEVICE_ID_PATTERN = /^[a-z0-9-]{16,96}$/i;
const SUPPORTED_SUBSCRIPTIONS = new Set([
  "lisboa:Azul",
  "lisboa:Amarela",
  "lisboa:Verde",
  "lisboa:Vermelha",
]);

type RequestFunction = (
  url: string,
  options?: ExternalRequestOptions,
) => ReturnType<typeof requestText>;

export interface MobileNotificationPreferences {
  deviceId: string;
  enabled: boolean;
  expoPushToken: string;
  subscriptions: string[];
}

export function parseMobileNotificationPreferences(
  requestBody: Record<string, unknown>,
): MobileNotificationPreferences {
  const { deviceId, enabled, expoPushToken, subscriptions } = requestBody;
  if (
    typeof deviceId !== "string"
    || !DEVICE_ID_PATTERN.test(deviceId)
    || typeof enabled !== "boolean"
    || typeof expoPushToken !== "string"
    || !EXPO_PUSH_TOKEN_PATTERN.test(expoPushToken)
    || !Array.isArray(subscriptions)
    || subscriptions.length > SUPPORTED_SUBSCRIPTIONS.size
    || !subscriptions.every((subscription) => (
      typeof subscription === "string" && SUPPORTED_SUBSCRIPTIONS.has(subscription)
    ))
  ) {
    throw createHttpError("As preferências de notificações são inválidas.", 400, {
      error: "invalid_notification_preferences",
    });
  }

  return {
    deviceId,
    enabled,
    expoPushToken,
    subscriptions: [...new Set(subscriptions as string[])],
  };
}

export async function saveMobileNotificationPreferences(
  preferences: MobileNotificationPreferences,
  {
    environment = process.env,
    request = requestText,
  }: {
    environment?: NodeJS.ProcessEnv;
    request?: RequestFunction;
  } = {},
): Promise<void> {
  const { key, url } = mobileNotificationsSupabaseConfiguration(environment);
  const response = await request(`${url}/rest/v1/rpc/${NOTIFICATION_PREFERENCES_RPC}`, {
    method: "POST",
    headers: {
      accept: "application/json",
      apikey: key,
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      notification_device_id: preferences.deviceId,
      notification_enabled: preferences.enabled,
      notification_expo_push_token: preferences.expoPushToken,
      notification_subscriptions: preferences.subscriptions,
    }),
    timeout: 10_000,
  });

  if (!response.ok) {
    throw createHttpError("Não foi possível guardar as preferências de notificações.", 502, {
      error: "notification_preferences_unavailable",
    });
  }
}

function mobileNotificationsSupabaseConfiguration(environment: NodeJS.ProcessEnv) {
  const url = String(environment.SUPABASE_URL || "").replace(/\/$/, "");
  const key = environment.SUPABASE_SECRET_KEY || environment.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw createHttpError("O serviço de notificações ainda não está configurado.", 503, {
      error: "missing_notification_config",
    });
  }
  return { key, url };
}
