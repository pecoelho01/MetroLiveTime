import { normalizeText, slugify } from "@/lib/text";
import type { NetworkConfig, Station } from "@/networks/types";

export function stationSlug(station: Station, network: NetworkConfig): string {
  const baseSlug = slugify(station.name);
  const hasDuplicate = network.stations.some(
    (candidate) => candidate.code !== station.code && slugify(candidate.name) === baseSlug,
  );

  return hasDuplicate ? `${baseSlug}-${slugify(station.code)}` : baseSlug;
}

export function stationFromSlug(slug: string, network: NetworkConfig): Station | null {
  const normalizedSlug = slugify(slug);

  return network.stations.find((station) => {
    return stationSlug(station, network) === normalizedSlug || slugify(station.code) === normalizedSlug;
  }) ?? null;
}

export function findStation(query: string, network: NetworkConfig): Station | null {
  const normalizedQuery = normalizeText(query.trim());
  if (!normalizedQuery) return null;

  return network.stations.find((station) => {
    return normalizeText(station.name) === normalizedQuery
      || normalizeText(station.code) === normalizedQuery;
  }) ?? network.stations.find((station) => {
    return normalizeText(`${station.name} ${station.code}`).includes(normalizedQuery);
  }) ?? null;
}
