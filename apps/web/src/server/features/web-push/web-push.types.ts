import type { NetworkSlug } from "@/app/lib/metro/types";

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
