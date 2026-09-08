import type { NetworkConfig } from "@/app/lib/metro/types";

export const DEFAULT_FAVORITE_GROUP_NAME = "Os meus favoritos";

export interface FavoriteGroup {
  id: string;
  name: string;
  stationCodes: string[];
}

export interface FavoriteGroupsDocument {
  version: 1;
  groups: FavoriteGroup[];
  ungroupedStationCodes: string[];
}

export function createFavoriteGroupsDocument(
  groups: FavoriteGroup[],
  ungroupedStationCodes: string[] = [],
): FavoriteGroupsDocument {
  return { version: 1, groups, ungroupedStationCodes };
}

export function parseFavoriteGroups(
  value: unknown,
  network: NetworkConfig,
): FavoriteGroupsDocument | null {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.groups)) {
    return null;
  }

  const validCodes = new Set(network.stations.map((station) => station.code));
  const ungroupedStationCodes = Array.isArray(value.ungroupedStationCodes)
    ? [...new Set(value.ungroupedStationCodes.filter(
      (code): code is string => typeof code === "string" && validCodes.has(code),
    ))]
    : [];
  const groups = value.groups.flatMap((group) => {
    if (!isRecord(group) || typeof group.id !== "string" || typeof group.name !== "string") {
      return [];
    }

    const stationCodes = Array.isArray(group.stationCodes)
      ? [...new Set(group.stationCodes.filter(
        (code): code is string => typeof code === "string" && validCodes.has(code),
      ))]
      : [];
    return [{ id: group.id, name: group.name.trim() || DEFAULT_FAVORITE_GROUP_NAME, stationCodes }];
  });

  return createFavoriteGroupsDocument(groups, ungroupedStationCodes);
}

export function migrateFavoriteGroups(
  groupedValue: unknown,
  flatValue: unknown,
  network: NetworkConfig,
): FavoriteGroupsDocument {
  const parsedGroups = parseFavoriteGroups(groupedValue, network);
  if (parsedGroups) return parsedGroups;

  const validCodes = new Set(network.stations.map((station) => station.code));
  const stationCodes = Array.isArray(flatValue)
    ? [...new Set(flatValue.filter(
      (code): code is string => typeof code === "string" && validCodes.has(code),
    ))]
    : [];
  return createFavoriteGroupsDocument([{
    id: "my-favorites",
    name: DEFAULT_FAVORITE_GROUP_NAME,
    stationCodes,
  }]);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
