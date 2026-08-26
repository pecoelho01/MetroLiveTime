import {
  ApplicationServer,
  importVapidKeys,
  PushMessageError,
  Urgency,
} from "@negrel/webpush";
import {
  createWebPushNotificationPayload,
  webPushOutcomeForStatus,
  type ClaimedWebPushEvent,
  type WebPushAttemptResult,
  type WebPushRecipient,
} from "./web-push-dispatch.ts";

const WEB_PUSH_TIMEOUT_MS = 12_000;
const WEB_PUSH_TTL_SECONDS = 15 * 60;

export async function sendWebPushBatch(
  notificationEvent: ClaimedWebPushEvent,
  recipients: WebPushRecipient[],
): Promise<WebPushAttemptResult[]> {
  const applicationServer = await createApplicationServer();
  const payload = JSON.stringify(createWebPushNotificationPayload(notificationEvent));
  const topic = `${notificationEvent.network}-${notificationEvent.line}`;

  return Promise.all(recipients.map(async (recipient) => {
    try {
      const subscriber = applicationServer.subscribe({
        endpoint: recipient.endpoint,
        keys: { auth: recipient.auth, p256dh: recipient.p256dh },
      });
      await withTimeout(subscriber.pushTextMessage(payload, {
        ttl: WEB_PUSH_TTL_SECONDS,
        topic,
        urgency: Urgency.High,
      }));
      return {
        installationId: recipient.installation_id,
        outcome: "success",
        error: null,
      };
    } catch (error) {
      const responseStatus = error instanceof PushMessageError ? error.response.status : null;
      const outcome = responseStatus === null
        ? "temporary"
        : webPushOutcomeForStatus(responseStatus);
      return {
        installationId: recipient.installation_id,
        outcome,
        error: outcome === "invalid" ? null : webPushErrorMessage(error, responseStatus),
      };
    }
  }));
}

async function createApplicationServer(): Promise<ApplicationServer> {
  const publicKey = Deno.env.get("WEB_PUSH_VAPID_PUBLIC_KEY")?.trim();
  const privateKey = Deno.env.get("WEB_PUSH_VAPID_PRIVATE_KEY")?.trim();
  const subject = Deno.env.get("WEB_PUSH_VAPID_SUBJECT")?.trim();
  if (!publicKey || !privateKey || !subject || !/^(mailto:|https:\/\/)/.test(subject)) {
    throw new Error("Web push VAPID configuration is unavailable");
  }

  const publicKeyBytes = decodeBase64Url(publicKey);
  const privateKeyBytes = decodeBase64Url(privateKey);
  if (publicKeyBytes.length !== 65 || publicKeyBytes[0] !== 4 || privateKeyBytes.length !== 32) {
    throw new Error("Web push VAPID keys are invalid");
  }

  const vapidKeys = await importVapidKeys({
    publicKey: {
      crv: "P-256",
      ext: true,
      key_ops: ["verify"],
      kty: "EC",
      x: encodeBase64Url(publicKeyBytes.slice(1, 33)),
      y: encodeBase64Url(publicKeyBytes.slice(33, 65)),
    },
    privateKey: {
      crv: "P-256",
      d: encodeBase64Url(privateKeyBytes),
      ext: true,
      key_ops: ["sign"],
      kty: "EC",
      x: encodeBase64Url(publicKeyBytes.slice(1, 33)),
      y: encodeBase64Url(publicKeyBytes.slice(33, 65)),
    },
  });

  return ApplicationServer.new({ contactInformation: subject, vapidKeys });
}

async function withTimeout(operation: Promise<void>): Promise<void> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timeoutId = setTimeout(() => reject(new Error("Web push request timed out")), WEB_PUSH_TIMEOUT_MS);
  });
  try {
    await Promise.race([operation, timeout]);
  } finally {
    clearTimeout(timeoutId);
  }
}

function decodeBase64Url(value: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Web push VAPID key is invalid");
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const decoded = atob((value + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0));
}

function encodeBase64Url(value: Uint8Array): string {
  let binary = "";
  for (const byte of value) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function webPushErrorMessage(error: unknown, responseStatus: number | null): string {
  if (responseStatus !== null) return `Web push HTTP ${responseStatus}`;
  return error instanceof Error && error.message
    ? error.message.slice(0, 500)
    : "Unknown web push error";
}
