import type { NetworkConfig } from "@/app/lib/metro/types";

export const DEFAULT_FAVORITE_GROUP_NAME = "Os meus favoritos";
export const DEFAULT_FAVORITE_GROUP_ID = "my-favorites";
const OVERLAPPING_FAVORITE_GROUP_ID = "favoritos-autonomos-sobrepostos";
const OVERLAPPING_FAVORITE_GROUP_NAME = "Favoritos autónomos sobrepostos";

export interface FavoriteGroup {
  id: string;
  name: string;
  stationCodes: string[];
  stationDirections?: Record<string, string>;
}

export interface FavoriteGroupsDocument {
  version: 1;
  groups: FavoriteGroup[];
  ungroupedStationCodes: string[];
  ungroupedStationDirections: Record<string, string>;
}

export function createFavoriteGroupsDocument(
  groups: FavoriteGroup[],
  ungroupedStationCodes: string[] = [],
  ungroupedStationDirections: Record<string, string> = {},
): FavoriteGroupsDocument {
  return { version: 1, groups, ungroupedStationCodes, ungroupedStationDirections };
}

function withDefaultFavoriteGroup(
  groups: FavoriteGroup[],
  ungroupedStationCodes: string[],
  ungroupedStationDirections: Record<string, string>,
): FavoriteGroupsDocument {
  const defaultGroup = groups.find((group) => group.id === DEFAULT_FAVORITE_GROUP_ID);
  const defaultStationCodes = [...new Set(defaultGroup?.stationCodes || [])];
  const defaultStationDirections = { ...(defaultGroup?.stationDirections || {}) };
  const defaultCodes = new Set(defaultStationCodes);
  const overlappingStationCodes = ungroupedStationCodes.filter((code) => defaultCodes.has(code));
  const standaloneStationCodes = ungroupedStationCodes.filter((code) => !defaultCodes.has(code));
  const standaloneStationDirections = Object.fromEntries(
    Object.entries(ungroupedStationDirections).filter(([code]) => standaloneStationCodes.includes(code)),
  );
  const overlappingGroup = overlappingStationCodes.length > 0
    ? {
      id: OVERLAPPING_FAVORITE_GROUP_ID,
      name: OVERLAPPING_FAVORITE_GROUP_NAME,
      stationCodes: overlappingStationCodes,
      stationDirections: Object.fromEntries(
        overlappingStationCodes
          .filter((code) => typeof ungroupedStationDirections[code] === "string")
          .map((code) => [code, ungroupedStationDirections[code]]),
      ),
    }
    : null;
  const nextGroups = groups.filter((group) => group.id !== DEFAULT_FAVORITE_GROUP_ID);
  nextGroups.unshift({
    id: DEFAULT_FAVORITE_GROUP_ID,
    name: DEFAULT_FAVORITE_GROUP_NAME,
    stationCodes: [...defaultStationCodes, ...standaloneStationCodes],
    stationDirections: { ...defaultStationDirections, ...standaloneStationDirections },
  });
  if (overlappingGroup) nextGroups.push(overlappingGroup);
  return createFavoriteGroupsDocument(nextGroups);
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
  const ungroupedCodes = new Set(ungroupedStationCodes);
  const ungroupedStationDirections = isRecord(value.ungroupedStationDirections)
    ? Object.fromEntries(Object.entries(value.ungroupedStationDirections).filter(([code, direction]) => ungroupedCodes.has(code) && typeof direction === "string"))
    : {};
  const groups = value.groups.flatMap((group) => {
    if (!isRecord(group) || typeof group.id !== "string" || typeof group.name !== "string") {
      return [];
    }

    const stationCodes = Array.isArray(group.stationCodes)
      ? [...new Set(group.stationCodes.filter(
        (code): code is string => typeof code === "string" && validCodes.has(code),
      ))]
      : [];
    const stationDirections = isRecord(group.stationDirections)
      ? Object.fromEntries(Object.entries(group.stationDirections).filter(([code, direction]) => stationCodes.includes(code) && typeof direction === "string")) as Record<string, string>
      : {};
    return [{ id: group.id, name: group.name.trim() || DEFAULT_FAVORITE_GROUP_NAME, stationCodes, stationDirections }];
  });

  return withDefaultFavoriteGroup(groups, ungroupedStationCodes, ungroupedStationDirections as Record<string, string>);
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
    id: DEFAULT_FAVORITE_GROUP_ID,
    name: DEFAULT_FAVORITE_GROUP_NAME,
    stationCodes,
  }]);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
