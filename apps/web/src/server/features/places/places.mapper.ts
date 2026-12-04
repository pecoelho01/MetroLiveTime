import { asRecord, createHttpError } from "@/server/http";
import type {
  GooglePlaceDetailsResult,
  GooglePlacePredictionResult,
} from "@/server/features/places/places.types";

export const PLACE_ID_PATTERN = /^[A-Za-z0-9_-]{10,255}$/;

export function parsePlaceDetailsResponse(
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

export function firstPlaceType(types: string[] | undefined): string {
  return (types || []).find((placeType) => placeType !== "point_of_interest")
    || types?.[0]
    || "place";
}

export function parseAutocompleteResponse(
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

export function parsePlacePrediction(suggestion: unknown): GooglePlacePredictionResult {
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
export function parseOptionalPlaceTypes(types: unknown): string[] | undefined {
  if (types === undefined) return undefined;

  const isStringList = Array.isArray(types)
    && types.every((placeType) => typeof placeType === "string");
  if (!isStringList) throw invalidPlacesResponse();

  return types;
}

export function invalidPlacesResponse(): Error {
  return createHttpError(
    "A Google Places devolveu uma resposta inválida.",
    502,
    { error: "invalid_places_response" },
  );
}
