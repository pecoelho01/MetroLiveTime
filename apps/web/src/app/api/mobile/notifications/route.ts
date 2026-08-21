import {
  errorResponse,
  jsonResponse,
  requestJsonRecord,
} from "@/server/http";
import {
  parseMobileNotificationPreferences,
  saveMobileNotificationPreferences,
} from "@/server/mobile-notifications";
import {
  consumeRequestLimit,
  requestClientIdentifier,
} from "@/server/request-rate-limit";

export const runtime = "nodejs";

const REQUESTS_PER_MINUTE = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;

export async function POST(request: Request): Promise<Response> {
  try {
    const rateLimit = consumeRequestLimit(
      "mobile-notifications",
      requestClientIdentifier(request),
      REQUESTS_PER_MINUTE,
      RATE_LIMIT_WINDOW_MS,
    );
    if (!rateLimit.allowed) {
      return jsonResponse(
        {
          error: "notification_preferences_rate_limited",
          message: "Foram efetuadas demasiadas alterações. Tenta novamente dentro de instantes.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfter) },
        },
      );
    }

    const requestBody = await requestJsonRecord(request);
    const preferences = parseMobileNotificationPreferences(requestBody);
    await saveMobileNotificationPreferences(preferences);
    return jsonResponse({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
