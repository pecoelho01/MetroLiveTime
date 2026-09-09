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
    const document = migrateFavoriteGroups(
      readJson(storageKey),
      readJson(legacyStorageKey),
      network,
    );
    // A sincronização é necessária porque a rede é selecionada pelo segmento da URL.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGroups(document.groups);
    setStorageError(!writeJson(storageKey, document));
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
    const trimmedName = name.trim();
    if (!trimmedName) return null;
    const id = createId();
    persist([...groups, { id, name: trimmedName, stationCodes: station ? [station.code] : [], stationDirections: station ? { [station.code]: "" } : {} }]);
    return id;
  }

  function addGroupAndSave(name: string, station: Station, direction = ""): string | null {
    const trimmedName = name.trim();
    if (!trimmedName) return null;
    const id = createId();
    persist([...groups, { id, name: trimmedName, stationCodes: [station.code], stationDirections: { [station.code]: direction } }]);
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
      const hasStation = group.stationCodes.includes(station.code);
      return {
        ...group,
        stationCodes: hasStation
          ? group.stationCodes.filter((code) => code !== station.code)
          : [...group.stationCodes, station.code],
        stationDirections: hasStation
          ? Object.fromEntries(Object.entries(group.stationDirections || {})
            .filter(([code]) => code !== station.code))
          : { ...(group.stationDirections || {}), [station.code]: direction },
      };
    }));
  }

  function saveStation(station: Station, groupId: string, direction = "") {
    const nextGroups = groups.map((group) => group.id === groupId
      ? { ...group, stationCodes: group.stationCodes.includes(station.code) ? group.stationCodes : [...group.stationCodes, station.code], stationDirections: { ...(group.stationDirections || {}), [station.code]: direction } }
      : group);
    persist(nextGroups);
  }

  function isFavorite(station: Station) {
    return favoriteCodes.includes(station.code);
  }

  function toggleFavorite(station: Station) {
    if (isFavorite(station)) {
      persist(groups.map((group) => ({
        ...group,
        stationCodes: group.stationCodes.filter((code) => code !== station.code),
        stationDirections: Object.fromEntries(Object.entries(group.stationDirections || {})
          .filter(([code]) => code !== station.code)),
      })));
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

function readJson(key: string): unknown {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as unknown : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function createId(): string {
  return `favorite-group-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
