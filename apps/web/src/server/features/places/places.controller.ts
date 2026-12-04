import {
  autocompleteGooglePlaces,
  getGooglePlaceDetails,
  validatePlacesNetwork,
} from "@/server/features/places/places.service";
import {
  errorResponse,
  jsonResponse,
  requestJsonRecord,
  requestStringField,
} from "@/server/http";
import {
  consumeRequestLimit,
  requestClientIdentifier,
  validateSameOriginRequest,
} from "@/server/request-rate-limit";

const AUTOCOMPLETE_REQUESTS_PER_MINUTE = 24;
const DETAILS_REQUESTS_PER_MINUTE = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;

export async function autocompletePlacesController(request: Request): Promise<Response> {
  try {
    validateSameOriginRequest(request);
    const rateLimit = consumeRequestLimit(
      "places-autocomplete",
      requestClientIdentifier(request),
      AUTOCOMPLETE_REQUESTS_PER_MINUTE,
      RATE_LIMIT_WINDOW_MS,
    );
    if (!rateLimit.allowed) {
      return jsonResponse(
        {
          error: "places_rate_limited",
          message: "Foram efetuadas demasiadas pesquisas. Tenta novamente dentro de instantes.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfter) },
        },
      );
    }

    const body = await requestJsonRecord(request);
    const network = validatePlacesNetwork(body.network);
    const predictions = await autocompleteGooglePlaces(
      requestStringField(body, "query"),
      requestStringField(body, "sessionToken"),
      network,
    );

    return jsonResponse(predictions);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function getPlaceDetailsController(request: Request): Promise<Response> {
  try {
    validateSameOriginRequest(request);
    const rateLimit = consumeRequestLimit(
      "places-details",
      requestClientIdentifier(request),
      DETAILS_REQUESTS_PER_MINUTE,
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
