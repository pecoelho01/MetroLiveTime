import { normalizeText } from "@/app/lib/text";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

export function findStationByExactSearch(
  query: string,
  network: NetworkConfig,
): Station | undefined {
  const normalizedQuery = normalizeText(query).trim();

  if (!normalizedQuery) {
    return undefined;
  }

  return network.stations.find((station) => (
    normalizeText(station.name) === normalizedQuery
    || normalizeText(station.code) === normalizedQuery
  ));
}

export function filterStations(
  query: string,
  network: NetworkConfig,
): Station[] {
  const normalizedQuery = normalizeText(query).trim();
  if (!normalizedQuery) {
    return network.stations;
  }

  return network.stations.filter((station) => (
    normalizeText(`${station.name} ${station.code}`).includes(normalizedQuery)
  ));
}

export function resolveStationSearch(
  query: string,
  network: NetworkConfig,
): Station | undefined {
  return findStationByExactSearch(query, network)
    ?? filterStations(query, network)[0];
}

export function suggestStationMatches(
  query: string,
  network: NetworkConfig,
  maximumSuggestions = 8,
): Station[] {
  if (!query.trim() || maximumSuggestions <= 0) {
    return [];
  }

  return filterStations(query, network).slice(0, maximumSuggestions);
}
