"use client";

import { useEffect, useMemo, useState } from "react";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

export function useFavoriteStations(network: NetworkConfig) {
  const [favoriteCodes, setFavoriteCodes] = useState<string[]>([]);
  const storageKey = `metro-favorite-stations-${network.id}`;

  useEffect(() => {
    // Sincroniza o estado React com o armazenamento externo ao mudar de rede.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFavoriteCodes(readFavoriteCodes(storageKey, network));
  }, [network, storageKey]);

  const favoriteStations = useMemo(
    () => favoriteCodes.flatMap((code) => {
      const station = network.stations.find(
        (candidate) => candidate.code === code,
      );
      return station ? [station] : [];
    }),
    [favoriteCodes, network.stations],
  );

  function isFavorite(station: Station): boolean {
    return favoriteCodes.includes(station.code);
  }

  function toggleFavorite(station: Station) {
    const nextCodes = isFavorite(station)
      ? favoriteCodes.filter((code) => code !== station.code)
      : [...favoriteCodes, station.code];

    setFavoriteCodes(nextCodes);
    localStorage.setItem(storageKey, JSON.stringify(nextCodes));
  }

  return {
    favoriteStations,
    isFavorite,
    toggleFavorite,
  };
}

function readFavoriteCodes(
  storageKey: string,
  network: NetworkConfig,
): string[] {
  try {
    const storedValue = JSON.parse(
      localStorage.getItem(storageKey) || "[]",
    ) as unknown;
    if (!Array.isArray(storedValue)) {
      return [];
    }

    return storedValue.filter((code): code is string => (
      typeof code === "string"
      && network.stations.some((station) => station.code === code)
    ));
  } catch {
    return [];
  }
}
