import { getNetworkById } from "@/app/lib/metro/config";
import type { NetworkId } from "@/app/lib/metro/types";
import {
  fetchAutocompleteSuggestions,
  fetchPlaceDetails,
} from "@/server/features/places/places.gateway";
import {
  parseAutocompleteResponse,
  parsePlaceDetailsResponse,
  PLACE_ID_PATTERN,
} from "@/server/features/places/places.mapper";
import type {
  GooglePlaceDetailsResult,
  GooglePlacePredictionResult,
} from "@/server/features/places/places.types";
import { createHttpError } from "@/server/http";

const SESSION_TOKEN_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function autocompleteGooglePlaces(
  query: unknown,
  sessionToken: unknown,
  network: NetworkId,
  environment: NodeJS.ProcessEnv = process.env,
): Promise<GooglePlacePredictionResult[]> {
  const apiKey = googlePlacesApiKey(environment);
  const normalizedQuery = validateQuery(query);
  const normalizedSessionToken = validateSessionToken(sessionToken);

  const response = await fetchAutocompleteSuggestions({
    apiKey,
    query: normalizedQuery,
    sessionToken: normalizedSessionToken,
    network,
  });

  return parseAutocompleteResponse(response).slice(0, 5);
}

export async function getGooglePlaceDetails(
  placeId: unknown,
  sessionToken: unknown,
  network: NetworkId,
  environment: NodeJS.ProcessEnv = process.env,
): Promise<GooglePlaceDetailsResult> {
  const apiKey = googlePlacesApiKey(environment);
  const normalizedPlaceId = validatePlaceId(placeId);
  const normalizedSessionToken = validateSessionToken(sessionToken);

  const response = await fetchPlaceDetails({
    apiKey,
    placeId: normalizedPlaceId,
    sessionToken: normalizedSessionToken,
  });
  const placeDetails = parsePlaceDetailsResponse(response, normalizedPlaceId);
  if (!coordinatesWithinNetwork(placeDetails.latitude, placeDetails.longitude, network)) {
    throw createHttpError(
      "O destino selecionado fica fora da área desta rede.",
      422,
      { error: "place_outside_network" },
    );
  }

  return placeDetails;
}

export function validatePlacesNetwork(network: unknown): NetworkId {
  if (network === "lisbon" || network === "porto") {
    return network;
  }
  throw createHttpError(
    "A rede indicada é inválida.",
    400,
    { error: "invalid_places_network" },
  );
}

function googlePlacesApiKey(environment: NodeJS.ProcessEnv): string {
  const apiKey = String(environment.GOOGLE_MAPS_API_KEY || "").trim();
  if (!apiKey) {
    throw createHttpError(
      "A pesquisa Google Places não está configurada.",
      503,
      { error: "places_not_configured" },
    );
  }
  return apiKey;
}

function validateQuery(query: unknown): string {
  if (typeof query !== "string") {
    throw createHttpError(
      "O destino indicado é inválido.",
      400,
      { error: "invalid_places_query" },
    );
  }

  const normalizedQuery = query.trim().slice(0, 120);
  if (normalizedQuery.length < 3) {
    throw createHttpError(
      "Indica um destino com pelo menos 3 caracteres.",
      400,
      { error: "invalid_places_query" },
    );
  }
  return normalizedQuery;
}

function validateSessionToken(sessionToken: unknown): string {
  const normalizedSessionToken = typeof sessionToken === "string"
    ? sessionToken.trim()
    : "";
  if (!SESSION_TOKEN_PATTERN.test(normalizedSessionToken)) {
    throw createHttpError(
      "A sessão de pesquisa é inválida.",
      400,
      { error: "invalid_places_session" },
    );
  }
  return normalizedSessionToken;
}

function validatePlaceId(placeId: unknown): string {
  const normalizedPlaceId = typeof placeId === "string" ? placeId.trim() : "";
  if (!PLACE_ID_PATTERN.test(normalizedPlaceId)) {
    throw createHttpError(
      "O identificador do destino é inválido.",
      400,
      { error: "invalid_place_id" },
    );
  }
  return normalizedPlaceId;
}

function coordinatesWithinNetwork(
  latitude: number,
  longitude: number,
  network: NetworkId,
): boolean {
  const bounds = getNetworkById(network).destinationSearchBounds;
  return latitude >= bounds.low.latitude
    && latitude <= bounds.high.latitude
    && longitude >= bounds.low.longitude
    && longitude <= bounds.high.longitude;
}
