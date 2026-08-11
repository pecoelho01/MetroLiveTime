import type { NetworkConfig, Station } from "@/app/lib/metro/types";

export function stationMapQuery(
  station: Station,
  network: NetworkConfig,
): string {
  const coordinates = network.coordinates[station.code];

  if (coordinates) {
    return encodeURIComponent(coordinates.join(","));
  }

  const operatorName = network.id === "porto" ? "Metro do Porto" : "Metro";
  return encodeURIComponent(`${operatorName} ${station.name}`);
}
