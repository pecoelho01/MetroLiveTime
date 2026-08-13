import type { DestinationSuggestion } from "@/app/(metro)/[network]/viagem/lib/types";
import { normalizeText } from "@/app/lib/text";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

interface GeocodePlace {
  name: string;
  latitude: number;
  longitude: number;
}

export async function searchPlaces(
  query: string,
  network: NetworkConfig,
  signal?: AbortSignal,
): Promise<DestinationSuggestion[]> {
  const response = await fetch(
    `/api/geocode?q=${encodeURIComponent(query)}&network=${network.id}`,
    { signal },
  );
  const places = await response.json() as GeocodePlace[];

  if (!response.ok || !Array.isArray(places)) {
    return [];
  }

  return places.map(placeToSuggestion);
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
): DestinationSuggestion | null {
  const coordinates = network.coordinates[station.code];
  if (!coordinates) {
    return null;
  }

  return {
    type: "station",
    label: station.name,
    name: station.name,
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
    coordinates: [place.latitude, place.longitude],
  };
}
