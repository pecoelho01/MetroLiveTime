import { getNetworkById } from "@/app/lib/metro/config";
import type { NetworkId } from "@/app/lib/metro/types";
import { asRecord, createHttpError, fetchJson } from "@/server/http";

const GOOGLE_PLACES_AUTOCOMPLETE_URL =
  "https://places.googleapis.com/v1/places:autocomplete";
const GOOGLE_PLACES_DETAILS_URL = "https://places.googleapis.com/v1/places";
const AUTOCOMPLETE_TIMEOUT_MS = 5_000;
const DETAILS_TIMEOUT_MS = 5_000;
const NETWORK_BOUNDS_PADDING_DEGREES = 0.1;

const NETWORK_BOUNDS = {
  lisbon: createNetworkBounds("lisbon"),
  porto: createNetworkBounds("porto"),
} as const;

const SESSION_TOKEN_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PLACE_ID_PATTERN = /^[A-Za-z0-9_-]{10,255}$/;

interface GooglePlaceDetailsResponse {
  id?: string;
  formattedAddress?: string;
  location?: {
    latitude?: number;
    longitude?: number;
  };
  types?: string[];
}

export interface GooglePlacePredictionResult {
  placeId: string;
  name: string;
  address: string;
  placeType: string;
}

export interface GooglePlaceDetailsResult {
  placeId: string;
  address: string;
  latitude: number;
  longitude: number;
  placeType: string;
}

export async function autocompleteGooglePlaces(
  query: string,
  sessionToken: string,
  network: NetworkId,
  environment: NodeJS.ProcessEnv = process.env,
): Promise<GooglePlacePredictionResult[]> {
  const apiKey = googlePlacesApiKey(environment);
  const normalizedQuery = validateQuery(query);
  validateSessionToken(sessionToken);

  const response = await fetchJson<unknown>(
    GOOGLE_PLACES_AUTOCOMPLETE_URL,
    {
      method: "POST",
      timeout: AUTOCOMPLETE_TIMEOUT_MS,
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
        "x-goog-fieldmask": [
          "suggestions.placePrediction.placeId",
          "suggestions.placePrediction.structuredFormat.mainText.text",
          "suggestions.placePrediction.structuredFormat.secondaryText.text",
          "suggestions.placePrediction.types",
        ].join(","),
      },
      body: JSON.stringify({
        input: normalizedQuery,
        includedRegionCodes: ["pt"],
        languageCode: "pt-PT",
        regionCode: "PT",
        sessionToken,
        locationRestriction: {
          rectangle: NETWORK_BOUNDS[network],
        },
      }),
    },
  );

  return parseAutocompleteResponse(response).slice(0, 5);
}

export async function getGooglePlaceDetails(
  placeId: string,
  sessionToken: string,
  network: NetworkId,
  environment: NodeJS.ProcessEnv = process.env,
): Promise<GooglePlaceDetailsResult> {
  const apiKey = googlePlacesApiKey(environment);
  const normalizedPlaceId = String(placeId || "").trim();
  validatePlaceId(normalizedPlaceId);
  validateSessionToken(sessionToken);

  const url = new URL(
    `${GOOGLE_PLACES_DETAILS_URL}/${encodeURIComponent(normalizedPlaceId)}`,
  );
  url.searchParams.set("languageCode", "pt-PT");
  url.searchParams.set("regionCode", "PT");
  url.searchParams.set("sessionToken", sessionToken);

  const response = await fetchJson<GooglePlaceDetailsResponse>(url, {
    timeout: DETAILS_TIMEOUT_MS,
    headers: {
      accept: "application/json",
      "x-goog-api-key": apiKey,
      "x-goog-fieldmask": "id,formattedAddress,location,types",
    },
  });
  const record = asRecord(response);
  const latitude = Number(response.location?.latitude);
  const longitude = Number(response.location?.longitude);

  if (
    !record
    || !Number.isFinite(latitude)
    || !Number.isFinite(longitude)
  ) {
    throw createHttpError(
      "A Google Places devolveu um destino incompleto.",
      502,
      { error: "invalid_places_response" },
    );
  }
  if (!coordinatesWithinNetwork(latitude, longitude, network)) {
    throw createHttpError(
      "O destino selecionado fica fora da área desta rede.",
      422,
      { error: "place_outside_network" },
    );
  }

  return {
    placeId: String(response.id || normalizedPlaceId),
    address: String(response.formattedAddress || "").trim(),
    latitude,
    longitude,
    placeType: firstPlaceType(response.types),
  };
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

function validateQuery(query: string): string {
  const normalizedQuery = String(query || "").trim().slice(0, 120);
  if (normalizedQuery.length < 3) {
    throw createHttpError(
      "Indica um destino com pelo menos 3 caracteres.",
      400,
      { error: "invalid_places_query" },
    );
  }
  return normalizedQuery;
}

function validateSessionToken(sessionToken: string) {
  if (!SESSION_TOKEN_PATTERN.test(String(sessionToken || "").trim())) {
    throw createHttpError(
      "A sessão de pesquisa é inválida.",
      400,
      { error: "invalid_places_session" },
    );
  }
}

function validatePlaceId(placeId: string) {
  if (!PLACE_ID_PATTERN.test(placeId)) {
    throw createHttpError(
      "O identificador do destino é inválido.",
      400,
      { error: "invalid_place_id" },
    );
  }
}

function firstPlaceType(types: string[] | undefined): string {
  return (types || []).find((placeType) => placeType !== "point_of_interest")
    || types?.[0]
    || "place";
}

function parseAutocompleteResponse(
  response: unknown,
): GooglePlacePredictionResult[] {
  const responseRecord = asRecord(response);
  if (!responseRecord) {
    throw invalidPlacesResponse();
  }

  const suggestions = responseRecord.suggestions;
  if (suggestions === undefined) {
    return [];
  }
  if (!Array.isArray(suggestions)) {
    throw invalidPlacesResponse();
  }

  return suggestions.map((suggestion) => {
    const suggestionRecord = asRecord(suggestion);
    const prediction = asRecord(suggestionRecord?.placePrediction);
    const structuredFormat = asRecord(prediction?.structuredFormat);
    const mainText = asRecord(structuredFormat?.mainText);
    const secondaryText = structuredFormat?.secondaryText === undefined
      ? null
      : asRecord(structuredFormat.secondaryText);
    const placeId = typeof prediction?.placeId === "string"
      ? prediction.placeId.trim()
      : "";
    const name = typeof mainText?.text === "string"
      ? mainText.text.trim()
      : "";
    const address = typeof secondaryText?.text === "string"
      ? secondaryText.text.trim()
      : "";
    const types = prediction?.types === undefined
      ? undefined
      : prediction.types;

    if (
      !PLACE_ID_PATTERN.test(placeId)
      || !name
      || (types !== undefined && (
        !Array.isArray(types)
        || !types.every((placeType) => typeof placeType === "string")
      ))
      || (structuredFormat?.secondaryText !== undefined && !secondaryText)
    ) {
      throw invalidPlacesResponse();
    }

    return {
      placeId,
      name,
      address,
      placeType: firstPlaceType(types as string[] | undefined),
    };
  });
}

function invalidPlacesResponse(): Error {
  return createHttpError(
    "A Google Places devolveu uma resposta inválida.",
    502,
    { error: "invalid_places_response" },
  );
}

function coordinatesWithinNetwork(
  latitude: number,
  longitude: number,
  network: NetworkId,
): boolean {
  const bounds = NETWORK_BOUNDS[network];
  return latitude >= bounds.low.latitude
    && latitude <= bounds.high.latitude
    && longitude >= bounds.low.longitude
    && longitude <= bounds.high.longitude;
}

function createNetworkBounds(network: NetworkId) {
  const coordinates = Object.values(getNetworkById(network).coordinates);
  const latitudes = coordinates.map(([latitude]) => latitude);
  const longitudes = coordinates.map(([, longitude]) => longitude);

  return {
    low: {
      latitude: Math.min(...latitudes) - NETWORK_BOUNDS_PADDING_DEGREES,
      longitude: Math.min(...longitudes) - NETWORK_BOUNDS_PADDING_DEGREES,
    },
    high: {
      latitude: Math.max(...latitudes) + NETWORK_BOUNDS_PADDING_DEGREES,
      longitude: Math.max(...longitudes) + NETWORK_BOUNDS_PADDING_DEGREES,
    },
  };
}
