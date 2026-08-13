import {
  errorResponse,
  jsonResponse,
  requestJsonRecord,
  requestStringField,
} from "@/server/http";
import {
  getGooglePlaceDetails,
  validatePlacesNetwork,
} from "@/server/google-places";
import {
  consumeRequestLimit,
  requestClientIdentifier,
  validateSameOriginRequest,
} from "@/server/request-rate-limit";

export const runtime = "nodejs";

const REQUESTS_PER_MINUTE = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;

export async function POST(request: Request) {
  try {
    validateSameOriginRequest(request);
    const rateLimit = consumeRequestLimit(
      "places-details",
      requestClientIdentifier(request),
      REQUESTS_PER_MINUTE,
      RATE_LIMIT_WINDOW_MS,
    );
    if (!rateLimit.allowed) {
      return jsonResponse(
        {
          error: "places_rate_limited",
          message: "Foram confirmados demasiados destinos. Tenta novamente dentro de instantes.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfter) },
        },
      );
    }

    const body = await requestJsonRecord(request);
    const network = validatePlacesNetwork(body.network);
    const place = await getGooglePlaceDetails(
      requestStringField(body, "placeId"),
      requestStringField(body, "sessionToken"),
      network,
    );

    return jsonResponse(place);
  } catch (error) {
    return errorResponse(error);
  }
}
