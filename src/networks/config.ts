import {
  lisbonLineClass,
  lisbonLineHeadwayMinutes,
  lisbonLineRoutes,
  lisbonLineTerminals,
  lisbonStationCoordinates,
  lisbonStations,
} from "@/networks/lisbon/data";
import { portoMetroData } from "@/networks/porto/data";
import type { NetworkConfig, NetworkId, NetworkSlug } from "@/networks/types";

const networks: Record<NetworkId, NetworkConfig> = {
  lisbon: {
    id: "lisbon",
    slug: "lisboa",
    label: "Metro de Lisboa",
    shortLabel: "Lisboa",
    dataMode: "live",
    sunlightCoordinates: [38.7223, -9.1393],
    stations: lisbonStations,
    lineClass: lisbonLineClass,
    coordinates: lisbonStationCoordinates as unknown as Record<string, [number, number]>,
    lineRoutes: lisbonLineRoutes,
    lineTerminals: lisbonLineTerminals,
    lineHeadwayMinutes: lisbonLineHeadwayMinutes,
    statusLines: ["Azul", "Amarela", "Verde", "Vermelha"],
  },
  porto: {
    id: "porto",
    slug: "porto",
    label: "Metro do Porto",
    shortLabel: "Porto",
    dataMode: "estimated",
    sunlightCoordinates: [41.1579, -8.6291],
    stations: portoMetroData.stations,
    lineClass: portoMetroData.lineClass,
    coordinates: portoMetroData.coordinates as unknown as Record<string, [number, number]>,
    lineRoutes: portoMetroData.lineRoutes,
    lineTerminals: portoMetroData.lineTerminals,
    lineHeadwayMinutes: portoMetroData.lineHeadwayMinutes,
    statusLines: ["A", "B", "Bx", "C", "D", "E", "F"],
  },
};

const networkIdsBySlug: Record<NetworkSlug, NetworkId> = {
  lisboa: "lisbon",
  porto: "porto",
};

export function getNetworkById(networkId: NetworkId): NetworkConfig {
  return networks[networkId];
}

export function getNetworkBySlug(slug: string): NetworkConfig | null {
  const networkId = networkIdsBySlug[slug as NetworkSlug];
  return networkId ? networks[networkId] : null;
}

export function isNetworkSlug(slug: string): slug is NetworkSlug {
  return slug in networkIdsBySlug;
}

export function allNetworks(): NetworkConfig[] {
  return Object.values(networks);
}
