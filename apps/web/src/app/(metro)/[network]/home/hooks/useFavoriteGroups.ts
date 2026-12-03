"use client";

import { useEffect, useMemo, useState } from "react";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";
import {
  createFavoriteGroupsDocument,
  DEFAULT_FAVORITE_GROUP_ID,
  DEFAULT_FAVORITE_GROUP_NAME,
  migrateFavoriteGroups,
  type FavoriteGroup,
} from "@/app/(metro)/[network]/home/lib/favorite-groups";

export function useFavoriteGroups(network: NetworkConfig) {
  const storageKey = `metro-favorite-groups-${network.id}`;
  const legacyStorageKey = `metro-favorite-stations-${network.id}`;
  const [groups, setGroups] = useState<FavoriteGroup[]>([{
    id: DEFAULT_FAVORITE_GROUP_ID,
    name: DEFAULT_FAVORITE_GROUP_NAME,
    stationCodes: [],
    stationDirections: {},
  }]);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const favoritesDocument = migrateFavoriteGroups(
      readJson(storageKey),
      readJson(legacyStorageKey),
      network,
    );
    // A sincronização é necessária porque a rede é selecionada pelo segmento da URL.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGroups(favoritesDocument.groups);
    setStorageError(!writeJson(storageKey, favoritesDocument));
  }, [legacyStorageKey, network, storageKey]);

  const favoriteCodes = useMemo(
    () => [...new Set(groups.flatMap((group) => group.stationCodes))],
    [groups],
  );
  const favoriteStations = useMemo(
    () => favoriteCodes.flatMap((code) => {
      const station = network.stations.find((candidate) => candidate.code === code);
      return station ? [station] : [];
    }),
    [favoriteCodes, network.stations],
  );

  function persist(nextGroups: FavoriteGroup[]) {
    setGroups(nextGroups);
    setStorageError(!writeJson(
      storageKey,
      createFavoriteGroupsDocument(nextGroups),
    ));
  }

  function addGroup(name: string, station?: Station): string | null {
    return station ? addGroupAndSave(name, station) : addGroupWithStations(name, []);
  }

  function addGroupAndSave(name: string, station: Station, direction = ""): string | null {
    return addGroupWithStations(name, [station.code], { [station.code]: direction });
  }

  function addGroupWithStations(
    name: string,
    stationCodes: string[],
    stationDirections: Record<string, string> = {},
  ): string | null {
    const trimmedName = name.trim();
    if (!trimmedName) return null;
    const id = createId();
    persist([...groups, { id, name: trimmedName, stationCodes, stationDirections }]);
    return id;
  }

  function renameGroup(groupId: string, name: string) {
    const trimmedName = name.trim();
    if (!trimmedName || groupId === DEFAULT_FAVORITE_GROUP_ID) return;
    persist(groups.map((group) => group.id === groupId ? { ...group, name: trimmedName } : group));
  }

  function removeGroup(groupId: string) {
    if (groupId === DEFAULT_FAVORITE_GROUP_ID) return;
    persist(groups.filter((group) => group.id !== groupId));
  }

  function toggleStation(groupId: string, station: Station, direction = "") {
    persist(groups.map((group) => {
      if (group.id !== groupId) return group;
      return group.stationCodes.includes(station.code)
        ? removeStationFromGroup(group, station.code)
        : saveStationInGroup(group, station.code, direction);
    }));
  }

  function saveStation(station: Station, groupId: string, direction = "") {
    persist(groups.map((group) => (
      group.id === groupId ? saveStationInGroup(group, station.code, direction) : group
    )));
  }

  function isFavorite(station: Station) {
    return favoriteCodes.includes(station.code);
  }

  function toggleFavorite(station: Station) {
    if (isFavorite(station)) {
      persist(groups.map((group) => removeStationFromGroup(group, station.code)));
      return;
    }
    saveStation(station, DEFAULT_FAVORITE_GROUP_ID);
  }

  return {
    groups,
    storageError,
    favoriteCodes,
    favoriteStations,
    isFavorite,
    addGroup,
    addGroupAndSave,
    renameGroup,
    removeGroup,
    toggleStation,
    saveStation,
    toggleFavorite,
  };
}

/** Acrescenta a estação se ainda não existir e atualiza sempre a direção guardada. */
function saveStationInGroup(group: FavoriteGroup, stationCode: string, direction: string): FavoriteGroup {
  const stationCodes = group.stationCodes.includes(stationCode)
    ? group.stationCodes
    : [...group.stationCodes, stationCode];
  return {
    ...group,
    stationCodes,
    stationDirections: { ...(group.stationDirections || {}), [stationCode]: direction },
  };
}

function removeStationFromGroup(group: FavoriteGroup, stationCode: string): FavoriteGroup {
  const stationDirections = { ...(group.stationDirections || {}) };
  delete stationDirections[stationCode];
  return {
    ...group,
    stationCodes: group.stationCodes.filter((code) => code !== stationCode),
    stationDirections,
  };
}

function readJson(key: string): unknown {
  try {
    const storedText = localStorage.getItem(key);
    return storedText ? JSON.parse(storedText) : null;
  } catch {
    // Armazenamento bloqueado ou JSON corrompido: começa sem favoritos guardados.
    return null;
  }
}

function writeJson(key: string, storedValue: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(storedValue));
    return true;
  } catch {
    return false;
  }
}

function createId(): string {
  return `favorite-group-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
