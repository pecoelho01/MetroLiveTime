import { callWebPushRpc } from "@/server/features/web-push/web-push.gateway";
import type { WebPushNotificationPreferences } from "@/server/features/web-push/web-push.types";
import type { SupabaseRpcDependencies } from "@/server/shared/supabase/supabase-rpc.client";

const SET_WEB_PUSH_PREFERENCES_RPC = "set_web_push_notification_preferences";
const DELETE_WEB_PUSH_SUBSCRIPTION_RPC = "delete_web_push_notification_subscription";

export async function saveWebPushNotificationPreferences(
  preferences: WebPushNotificationPreferences,
  dependencies: SupabaseRpcDependencies = {},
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
  dependencies: SupabaseRpcDependencies = {},
): Promise<void> {
  await callWebPushRpc(
    DELETE_WEB_PUSH_SUBSCRIPTION_RPC,
    { notification_installation_id: installationId },
    dependencies,
  );
}
