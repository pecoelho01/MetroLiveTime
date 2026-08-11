import { distanceInMeters, type Coordinates } from "@/app/lib/geo";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

interface NearbyStation {
  station: Station;
  distance: number;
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
