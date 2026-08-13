import type {
  DestinationSuggestion,
  ResolvedDestinationSuggestion,
} from "@/app/(metro)/[network]/viagem/lib/types";
import { normalizeText } from "@/app/lib/text";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

interface GeocodePlace {
  placeId: string;
  name: string;
  address: string;
  placeType: string;
}

interface PlaceDetails {
  placeId: string;
  address: string;
  placeType: string;
  latitude: number;
  longitude: number;
}

interface PlaceApiError {
  error?: string;
  message?: string;
}

export type PlaceSearchErrorCode =
  | "places_not_configured"
  | "places_rate_limited"
  | "places_unavailable";

export class PlaceSearchError extends Error {
  constructor(public readonly code: PlaceSearchErrorCode) {
    super(code);
  }
}

export async function searchPlacePredictions(
  query: string,
  network: NetworkConfig,
  sessionToken: string,
  signal?: AbortSignal,
): Promise<DestinationSuggestion[]> {
  const response = await fetch("/api/places/autocomplete", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      query,
      network: network.id,
      sessionToken,
    }),
    signal,
  });
  const payload = await response.json() as GeocodePlace[] | PlaceApiError;

  if (!response.ok) {
    throw placeSearchError(payload);
  }

  return Array.isArray(payload) ? payload.map(placeToSuggestion) : [];
}

export async function resolvePlacePrediction(
  suggestion: DestinationSuggestion,
  sessionToken: string,
  network: NetworkConfig,
): Promise<ResolvedDestinationSuggestion> {
  if (!suggestion.placeId && isResolvedDestination(suggestion)) {
    return suggestion;
  }
  if (!suggestion.placeId) {
    throw new PlaceSearchError("places_unavailable");
  }

  const response = await fetch("/api/places/details", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      placeId: suggestion.placeId,
      sessionToken,
      network: network.id,
    }),
  });
  const payload = await response.json() as PlaceDetails | PlaceApiError;

  if (!response.ok || !("latitude" in payload) || !("longitude" in payload)) {
    throw placeSearchError(payload);
  }

  return {
    type: "place",
    label: suggestion.name,
    name: suggestion.name,
    secondaryLabel: payload.address || suggestion.secondaryLabel,
    placeType: payload.placeType || suggestion.placeType,
    source: "google",
    placeId: payload.placeId,
    coordinates: [payload.latitude, payload.longitude],
  };
}

export function findStation(
  input: string,
  network: NetworkConfig,
): Station | undefined {
  const query = normalizeJourneyInput(input);

  return network.stations.find((station) => (
    normalizeJourneyInput(station.name) === query
    || normalizeJourneyInput(station.code) === query
  ));
}

export function createStationSuggestion(
  station: Station,
  network: NetworkConfig,
): ResolvedDestinationSuggestion | null {
  const coordinates = network.coordinates[station.code];
  if (!coordinates) {
    return null;
  }

  return {
    type: "station",
    label: station.name,
    name: station.name,
    secondaryLabel: network.label,
    placeType: "subway_station",
    source: "local",
    coordinates,
    stationCode: station.code,
  };
}

export function normalizeJourneyInput(value: string): string {
  return normalizeText(value.trim());
}

function placeToSuggestion(place: GeocodePlace): DestinationSuggestion {
  return {
    type: "place",
    label: place.name,
    name: place.name,
    secondaryLabel: place.address,
    placeType: place.placeType,
    source: "google",
    placeId: place.placeId,
  };
}

function placeSearchError(payload: unknown): PlaceSearchError {
  const errorCode = (
    typeof payload === "object"
    && payload !== null
    && !Array.isArray(payload)
    && "error" in payload
  ) ? payload.error : null;

  if (errorCode === "places_not_configured") {
    return new PlaceSearchError("places_not_configured");
  }
  if (errorCode === "places_rate_limited") {
    return new PlaceSearchError("places_rate_limited");
  }
  return new PlaceSearchError("places_unavailable");
}

export function isResolvedDestination(
  suggestion: DestinationSuggestion,
): suggestion is ResolvedDestinationSuggestion {
  return Array.isArray(suggestion.coordinates)
    && suggestion.coordinates.length === 2
    && suggestion.coordinates.every(Number.isFinite);
}
