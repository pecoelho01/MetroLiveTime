export interface WebPushRecipient {
  installation_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  expiration_time: string | null;
}

export interface ClaimedWebPushEvent {
  id: number;
  network: "lisboa";
  line: string;
  event: "problem_started" | "problem_resolved";
  status_text: string;
  observed_at: string;
  recipients: WebPushRecipient[];
}

export interface WebPushNotificationPayload {
  title: string;
  body: string;
  icon: string;
  network: "lisboa";
  line: string;
  event: "problem_started" | "problem_resolved";
  tag: string;
  url: string;
}

export interface WebPushAttemptResult {
  installationId: string;
  outcome: "success" | "invalid" | "temporary";
  error: string | null;
}

export interface WebPushDeliveryResult {
  successfulInstallationIds: string[];
  invalidInstallationIds: string[];
  temporaryInstallationIds: string[];
  error: string | null;
}

interface WebPushDispatcherDependencies {
  claimEvent: (claimToken: string) => Promise<ClaimedWebPushEvent | null>;
  createClaimToken: () => string;
  recordResult: (
    notificationId: number,
    claimToken: string,
    deliveryResult: WebPushDeliveryResult,
  ) => Promise<void>;
  sendBatch: (
    notificationEvent: ClaimedWebPushEvent,
    recipients: WebPushRecipient[],
  ) => Promise<WebPushAttemptResult[]>;
}

interface WebPushDispatcherOptions {
  batchSize?: number;
  maxEvents?: number;
}

const SUPPORTED_LINES = new Set(["Azul", "Amarela", "Verde", "Vermelha"]);
const INSTALLATION_ID_PATTERN = /^web-[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SUBSCRIPTION_KEY_PATTERN = /^[A-Za-z0-9_-]+$/;

export async function dispatchPendingWebPushNotifications(
  dependencies: WebPushDispatcherDependencies,
  { batchSize = 25, maxEvents = 20 }: WebPushDispatcherOptions = {},
): Promise<number> {
  let successfulNotifications = 0;
  let dispatchFailed = false;

  for (let eventIndex = 0; eventIndex < maxEvents; eventIndex += 1) {
    const claimToken = dependencies.createClaimToken();
    const notificationEvent = await dependencies.claimEvent(claimToken);
    if (!notificationEvent) break;

    validateClaimedWebPushEvent(notificationEvent);
    const recipients = uniqueRecipients(notificationEvent.recipients);
    if (recipients.length === 0) {
      await dependencies.recordResult(notificationEvent.id, claimToken, emptyDeliveryResult());
      continue;
    }

    for (let offset = 0; offset < recipients.length; offset += batchSize) {
      const batchRecipients = recipients.slice(offset, offset + batchSize);
      let attempts: WebPushAttemptResult[];
      try {
        attempts = await dependencies.sendBatch(notificationEvent, batchRecipients);
      } catch (error) {
        dispatchFailed = true;
        await dependencies.recordResult(notificationEvent.id, claimToken, {
          successfulInstallationIds: [],
          invalidInstallationIds: [],
          temporaryInstallationIds: batchRecipients.map(({ installation_id }) => installation_id),
          error: safeErrorMessage(error),
        });
        break;
      }

      const deliveryResult = parseWebPushAttempts(batchRecipients, attempts);
      await dependencies.recordResult(notificationEvent.id, claimToken, deliveryResult);
      successfulNotifications += deliveryResult.successfulInstallationIds.length;

      if (deliveryResult.temporaryInstallationIds.length > 0 || deliveryResult.error) {
        dispatchFailed = true;
        break;
      }
    }

    if (dispatchFailed) break;
  }

  if (dispatchFailed) throw new Error("One or more web push notification events failed");
  return successfulNotifications;
}

export function createWebPushNotificationPayload(
  notificationEvent: ClaimedWebPushEvent,
): WebPushNotificationPayload {
  validateClaimedWebPushEvent(notificationEvent);
  const problemStarted = notificationEvent.event === "problem_started";
  const statusText = notificationEvent.status_text.trim().slice(0, 240);

  return {
    title: problemStarted
      ? `Problemas na Linha ${notificationEvent.line}`
      : `Linha ${notificationEvent.line} normalizada`,
    body: problemStarted
      ? `A Linha ${notificationEvent.line} está com problemas. ${statusText}`
      : `A circulação na Linha ${notificationEvent.line} já foi normalizada.`,
    icon: "/assets/favicon.svg",
    network: notificationEvent.network,
    line: notificationEvent.line,
    event: notificationEvent.event,
    tag: `metrolivetime:${notificationEvent.network}:${notificationEvent.line}`,
    url: `/${notificationEvent.network}/linhas`,
  };
}

export function parseWebPushAttempts(
  recipients: WebPushRecipient[],
  attempts: WebPushAttemptResult[],
): WebPushDeliveryResult {
  if (!Array.isArray(attempts) || attempts.length !== recipients.length) {
    return {
      successfulInstallationIds: [],
      invalidInstallationIds: [],
      temporaryInstallationIds: recipients.map(({ installation_id }) => installation_id),
      error: "Web push response is invalid",
    };
  }

  const expectedIds = new Set(recipients.map(({ installation_id }) => installation_id));
  const attemptIds = attempts.map(({ installationId }) => installationId);
  if (new Set(attemptIds).size !== attempts.length || attemptIds.some((id) => !expectedIds.has(id))) {
    return {
      successfulInstallationIds: [],
      invalidInstallationIds: [],
      temporaryInstallationIds: [...expectedIds],
      error: "Web push response recipients are invalid",
    };
  }

  const successfulInstallationIds: string[] = [];
  const invalidInstallationIds: string[] = [];
  const temporaryInstallationIds: string[] = [];
  const errors: string[] = [];

  for (const attempt of attempts) {
    if (attempt.outcome === "success") {
      successfulInstallationIds.push(attempt.installationId);
    } else if (attempt.outcome === "invalid") {
      invalidInstallationIds.push(attempt.installationId);
    } else if (attempt.outcome === "temporary") {
      temporaryInstallationIds.push(attempt.installationId);
      if (attempt.error) errors.push(attempt.error);
    } else {
      temporaryInstallationIds.push(attempt.installationId);
      errors.push("Web push response outcome is invalid");
    }
  }

  return {
    successfulInstallationIds,
    invalidInstallationIds,
    temporaryInstallationIds,
    error: errors.length > 0 ? [...new Set(errors)].join("; ").slice(0, 500) : null,
  };
}

export function webPushOutcomeForStatus(
  status: number,
): "success" | "invalid" | "temporary" {
  if (status >= 200 && status < 300) return "success";
  if (status === 404 || status === 410) return "invalid";
  return "temporary";
}

function validateClaimedWebPushEvent(notificationEvent: ClaimedWebPushEvent): void {
  if (
    !notificationEvent
    || !Number.isInteger(notificationEvent.id)
    || notificationEvent.network !== "lisboa"
    || !SUPPORTED_LINES.has(notificationEvent.line)
    || !["problem_started", "problem_resolved"].includes(notificationEvent.event)
    || typeof notificationEvent.status_text !== "string"
    || !notificationEvent.status_text.trim()
    || notificationEvent.status_text.length > 1_000
    || typeof notificationEvent.observed_at !== "string"
    || !Number.isFinite(Date.parse(notificationEvent.observed_at))
    || !Array.isArray(notificationEvent.recipients)
    || notificationEvent.recipients.length > 500
    || !notificationEvent.recipients.every(isWebPushRecipient)
  ) {
    throw new Error("Pending web push notification event is invalid");
  }
}

function isWebPushRecipient(recipient: unknown): recipient is WebPushRecipient {
  if (typeof recipient !== "object" || recipient === null || Array.isArray(recipient)) return false;
  const candidate = recipient as Partial<WebPushRecipient>;

  let endpoint: URL;
  try {
    endpoint = new URL(String(candidate.endpoint || ""));
  } catch {
    return false;
  }

  return typeof candidate.installation_id === "string"
    && INSTALLATION_ID_PATTERN.test(candidate.installation_id)
    && endpoint.toString().length <= 2_048
    && isSupportedPushServiceEndpoint(endpoint)
    && typeof candidate.p256dh === "string"
    && candidate.p256dh.length >= 64
    && candidate.p256dh.length <= 180
    && SUBSCRIPTION_KEY_PATTERN.test(candidate.p256dh)
    && typeof candidate.auth === "string"
    && candidate.auth.length >= 16
    && candidate.auth.length <= 180
    && SUBSCRIPTION_KEY_PATTERN.test(candidate.auth)
    && (candidate.expiration_time === null || (
      typeof candidate.expiration_time === "string"
      && Number.isFinite(Date.parse(candidate.expiration_time))
    ));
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

function uniqueRecipients(recipients: WebPushRecipient[]): WebPushRecipient[] {
  const installationIds = new Set<string>();
  return recipients.filter((recipient) => {
    if (installationIds.has(recipient.installation_id)) return false;
    installationIds.add(recipient.installation_id);
    return true;
  });
}

function emptyDeliveryResult(): WebPushDeliveryResult {
  return {
    successfulInstallationIds: [],
    invalidInstallationIds: [],
    temporaryInstallationIds: [],
    error: null,
  };
}

function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 500) : "Unknown web push error";
}
