import { getNetworkById } from "@/app/lib/metro/config";
import type { NetworkId } from "@/app/lib/metro/types";
import { asRecord, createHttpError, fetchJson, readHttpError } from "@/server/http";

const GOOGLE_PLACES_AUTOCOMPLETE_URL =
  "https://places.googleapis.com/v1/places:autocomplete";
const GOOGLE_PLACES_DETAILS_URL = "https://places.googleapis.com/v1/places";
const AUTOCOMPLETE_TIMEOUT_MS = 5_000;
const DETAILS_TIMEOUT_MS = 5_000;

const SESSION_TOKEN_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PLACE_ID_PATTERN = /^[A-Za-z0-9_-]{10,255}$/;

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
  query: unknown,
  sessionToken: unknown,
  network: NetworkId,
  environment: NodeJS.ProcessEnv = process.env,
): Promise<GooglePlacePredictionResult[]> {
  const apiKey = googlePlacesApiKey(environment);
  const normalizedQuery = validateQuery(query);
  const normalizedSessionToken = validateSessionToken(sessionToken);

  const response = await requestGooglePlacesJson(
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
        sessionToken: normalizedSessionToken,
        locationRestriction: {
          rectangle: getNetworkById(network).destinationSearchBounds,
        },
      }),
    },
  );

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

  const url = new URL(
    `${GOOGLE_PLACES_DETAILS_URL}/${encodeURIComponent(normalizedPlaceId)}`,
  );
  url.searchParams.set("languageCode", "pt-PT");
  url.searchParams.set("regionCode", "PT");
  url.searchParams.set("sessionToken", normalizedSessionToken);

  const response = await requestGooglePlacesJson(url, {
    timeout: DETAILS_TIMEOUT_MS,
    headers: {
      accept: "application/json",
      "x-goog-api-key": apiKey,
      "x-goog-fieldmask": "id,formattedAddress,location,types",
    },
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

function parsePlaceDetailsResponse(
  response: unknown,
  requestedPlaceId: string,
): GooglePlaceDetailsResult {
  const placeRecord = asRecord(response);
  const location = asRecord(placeRecord?.location);
  const latitude = location?.latitude;
  const longitude = location?.longitude;
  const responsePlaceId = placeRecord?.id;
  const formattedAddress = placeRecord?.formattedAddress;

  if (
    !placeRecord
    || typeof latitude !== "number"
    || typeof longitude !== "number"
    || !Number.isFinite(latitude)
    || !Number.isFinite(longitude)
    || (responsePlaceId !== undefined && typeof responsePlaceId !== "string")
    || (formattedAddress !== undefined && typeof formattedAddress !== "string")
  ) {
    throw invalidPlacesResponse();
  }

  return {
    placeId: responsePlaceId?.trim() || requestedPlaceId,
    address: formattedAddress?.trim() || "",
    latitude,
    longitude,
    placeType: firstPlaceType(parseOptionalPlaceTypes(placeRecord.types)),
  };
}

async function requestGooglePlacesJson(
  url: string | URL,
  options: Parameters<typeof fetchJson>[1],
): Promise<unknown> {
  try {
    return await fetchJson<unknown>(url, options);
  } catch (error) {
    const { status } = readHttpError(error);

    if (status === 429) {
      throw createHttpError(
        "A pesquisa Google Places atingiu temporariamente o limite de pedidos.",
        429,
        { error: "places_rate_limited" },
      );
    }
    if (status === 401 || status === 403) {
      throw createHttpError(
        "A pesquisa Google Places não está configurada corretamente.",
        503,
        { error: "places_not_configured" },
      );
    }

    throw createHttpError(
      "A pesquisa Google Places está temporariamente indisponível.",
      503,
      { error: "places_unavailable" },
    );
  }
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

  return suggestions.map(parsePlacePrediction);
}

function parsePlacePrediction(suggestion: unknown): GooglePlacePredictionResult {
  const prediction = asRecord(asRecord(suggestion)?.placePrediction);
  const structuredFormat = asRecord(prediction?.structuredFormat);
  const mainText = asRecord(structuredFormat?.mainText);
  const hasSecondaryText = structuredFormat?.secondaryText !== undefined;
  const secondaryText = hasSecondaryText ? asRecord(structuredFormat?.secondaryText) : null;
  const placeId = typeof prediction?.placeId === "string" ? prediction.placeId.trim() : "";
  const name = typeof mainText?.text === "string" ? mainText.text.trim() : "";

  if (
    !PLACE_ID_PATTERN.test(placeId)
    || !name
    || (hasSecondaryText && typeof secondaryText?.text !== "string")
  ) {
    throw invalidPlacesResponse();
  }

  return {
    placeId,
    name,
    address: typeof secondaryText?.text === "string" ? secondaryText.text.trim() : "",
    placeType: firstPlaceType(parseOptionalPlaceTypes(prediction?.types)),
  };
}

/** `types` é opcional na resposta, mas quando existe tem de ser uma lista de strings. */
function parseOptionalPlaceTypes(types: unknown): string[] | undefined {
  if (types === undefined) return undefined;

  const isStringList = Array.isArray(types)
    && types.every((placeType) => typeof placeType === "string");
  if (!isStringList) throw invalidPlacesResponse();

  return types;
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
  const bounds = getNetworkById(network).destinationSearchBounds;
  return latitude >= bounds.low.latitude
    && latitude <= bounds.high.latitude
    && longitude >= bounds.low.longitude
    && longitude <= bounds.high.longitude;
}
