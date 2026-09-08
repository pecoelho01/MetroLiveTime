"use client";

import { useEffect, useMemo, useState } from "react";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";
import {
  createFavoriteGroupsDocument,
  migrateFavoriteGroups,
  type FavoriteGroup,
} from "@/app/(metro)/[network]/home/lib/favorite-groups";

export function useFavoriteGroups(network: NetworkConfig) {
  const storageKey = `metro-favorite-groups-${network.id}`;
  const legacyStorageKey = `metro-favorite-stations-${network.id}`;
  const [groups, setGroups] = useState<FavoriteGroup[]>([]);
  const [ungroupedStationCodes, setUngroupedStationCodes] = useState<string[]>([]);
  const [ungroupedStationDirections, setUngroupedStationDirections] = useState<Record<string, string>>({});

  useEffect(() => {
    const document = migrateFavoriteGroups(
      readJson(storageKey),
      readJson(legacyStorageKey),
      network,
    );
    // A sincronização é necessária porque a rede é selecionada pelo segmento da URL.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGroups(document.groups);
    setUngroupedStationCodes(document.ungroupedStationCodes);
    setUngroupedStationDirections(document.ungroupedStationDirections);
    localStorage.setItem(storageKey, JSON.stringify(document));
  }, [legacyStorageKey, network, storageKey]);

  const favoriteCodes = useMemo(
    () => [...new Set([...ungroupedStationCodes, ...groups.flatMap((group) => group.stationCodes)])],
    [groups, ungroupedStationCodes],
  );
  const favoriteStations = useMemo(
    () => favoriteCodes.flatMap((code) => {
      const station = network.stations.find((candidate) => candidate.code === code);
      return station ? [station] : [];
    }),
    [favoriteCodes, network.stations],
  );

  function persist(nextGroups: FavoriteGroup[], nextUngrouped = ungroupedStationCodes, nextDirections = ungroupedStationDirections) {
    setGroups(nextGroups);
    setUngroupedStationCodes(nextUngrouped);
    setUngroupedStationDirections(nextDirections);
    localStorage.setItem(storageKey, JSON.stringify(createFavoriteGroupsDocument(nextGroups, nextUngrouped, nextDirections)));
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
    if (!trimmedName) return;
    persist(groups.map((group) => group.id === groupId ? { ...group, name: trimmedName } : group));
  }

  function removeGroup(groupId: string) {
    persist(groups.filter((group) => group.id !== groupId));
  }

  function toggleStation(groupId: string, station: Station) {
    persist(groups.map((group) => {
      if (group.id !== groupId) return group;
      const hasStation = group.stationCodes.includes(station.code);
      return {
        ...group,
        stationCodes: hasStation
          ? group.stationCodes.filter((code) => code !== station.code)
          : [...group.stationCodes, station.code],
      };
    }));
  }

  function saveStation(station: Station, groupId: string | null, direction = "") {
    if (groupId === null) {
      if (ungroupedStationCodes.includes(station.code)) return;
      persist(groups, [...ungroupedStationCodes, station.code], { ...ungroupedStationDirections, [station.code]: direction });
      return;
    }
    const nextUngrouped = ungroupedStationCodes.filter((code) => code !== station.code);
    const nextGroups = groups.map((group) => group.id === groupId
      ? { ...group, stationCodes: group.stationCodes.includes(station.code) ? group.stationCodes : [...group.stationCodes, station.code], stationDirections: { ...(group.stationDirections || {}), [station.code]: direction } }
      : group);
    persist(nextGroups, nextUngrouped);
  }

  function toggleUngroupedStation(station: Station) {
    const nextCodes = ungroupedStationCodes.includes(station.code)
      ? ungroupedStationCodes.filter((code) => code !== station.code)
      : [...ungroupedStationCodes, station.code];
    persist(groups, nextCodes);
  }

  function isFavorite(station: Station) {
    return favoriteCodes.includes(station.code);
  }

  function toggleFavorite(station: Station) {
    if (isFavorite(station)) {
      persist(groups.map((group) => ({
        ...group,
        stationCodes: group.stationCodes.filter((code) => code !== station.code),
      })), ungroupedStationCodes.filter((code) => code !== station.code), Object.fromEntries(Object.entries(ungroupedStationDirections).filter(([code]) => code !== station.code)));
      return;
    }
    saveStation(station, null);
  }

  return {
    groups,
    ungroupedStationCodes,
    ungroupedStationDirections,
    favoriteCodes,
    favoriteStations,
    isFavorite,
    addGroup,
    addGroupAndSave,
    renameGroup,
    removeGroup,
    toggleStation,
    saveStation,
    toggleUngroupedStation,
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

function createId(): string {
  return `favorite-group-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
