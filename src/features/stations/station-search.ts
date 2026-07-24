import { distanceInMeters, type Coordinates } from "@/lib/geo";
import { normalizeText } from "@/lib/text";
import type { NetworkConfig, Station } from "@/networks/types";

interface NearbyStation {
  station: Station;
  distance: number;
}

export function findStationByExactSearch(
  query: string,
  network: NetworkConfig,
): Station | undefined {
  const normalizedQuery = normalizeText(query);

  return network.stations.find((station) => (
    normalizeText(station.name) === normalizedQuery
    || normalizeText(station.code) === normalizedQuery
  ));
}

export function filterStations(
  query: string,
  network: NetworkConfig,
): Station[] {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) {
    return network.stations;
  }

  return network.stations.filter((station) => (
    normalizeText(`${station.name} ${station.code}`).includes(normalizedQuery)
  ));
}

export function findNearestStation(
  currentLocation: Coordinates,
  network: NetworkConfig,
): NearbyStation | null {
  const stationsWithDistance = network.stations.flatMap((station) => {
    const stationCoordinates = network.coordinates[station.code];
    if (!stationCoordinates) {
      return [];
    }

    return [{
      station,
      distance: distanceInMeters(currentLocation, stationCoordinates),
    }];
  });

  return stationsWithDistance.sort(
    (left, right) => left.distance - right.distance,
  )[0] ?? null;
}
