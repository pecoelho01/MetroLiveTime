"use client";

import { useEffect, useState } from "react";
import { createDepartureGroups, type DepartureGroup } from "@/app/(metro)/[network]/lib/departures";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

const FAVORITE_DEPARTURES_REFRESH_MS = 10_000;
const FAVORITE_DEPARTURES_TIMEOUT_MS = 4_000;

export interface FavoriteDepartureState {
  groups: DepartureGroup[];
  loading: boolean;
  estimatedFallback: boolean;
}

export function useFavoriteDepartures(
  stations: Station[],
  network: NetworkConfig,
): Record<string, FavoriteDepartureState> {
  const [departures, setDepartures] = useState<Record<string, FavoriteDepartureState>>({});

  useEffect(() => {
    let isCancelled = false;
    const activeControllers = new Map<string, AbortController>();

    function setStationState(station: Station, state: FavoriteDepartureState) {
      if (!isCancelled) {
        setDepartures((current) => ({ ...current, [station.code]: state }));
      }
    }

    async function loadStation(station: Station) {
      activeControllers.get(station.code)?.abort();

      if (network.dataMode === "estimated") {
        setStationState(station, createEstimatedState(station, network));
        return;
      }

      const controller = new AbortController();
      activeControllers.set(station.code, controller);
      const timeout = window.setTimeout(() => controller.abort(), FAVORITE_DEPARTURES_TIMEOUT_MS);

      try {
        const groups = await fetchLiveDepartureGroups(station, network, controller.signal);
        setStationState(station, {
          groups,
          loading: false,
          estimatedFallback: !groups.some((group) => group.source === "live"),
        });
      } catch {
        // Um pedido substituído por outro mais recente não deve sobrepor o seu resultado.
        if (activeControllers.get(station.code) !== controller) return;
        setStationState(station, createEstimatedState(station, network));
      } finally {
        window.clearTimeout(timeout);
        if (activeControllers.get(station.code) === controller) {
          activeControllers.delete(station.code);
        }
      }
    }

    function refreshAllStations() {
      stations.forEach((station) => { void loadStation(station); });
    }

    function refreshVisibleStations() {
      if (!document.hidden) refreshAllStations();
    }

    // Os cartões são independentes: cada resposta atualiza apenas a sua estação.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDepartures(createLoadingStates(stations, network));
    refreshAllStations();

    const timer = window.setInterval(refreshVisibleStations, FAVORITE_DEPARTURES_REFRESH_MS);
    return () => {
      isCancelled = true;
      window.clearInterval(timer);
      activeControllers.forEach((controller) => controller.abort());
    };
  }, [network, stations]);

  return departures;
}

async function fetchLiveDepartureGroups(
  station: Station,
  network: NetworkConfig,
  signal: AbortSignal,
) {
  const response = await fetch(
    `/api/waiting/${encodeURIComponent(station.code)}`,
    { cache: "no-store", signal },
  );
  const payload: unknown = await response.json();
  if (!response.ok) throw new Error("Falha nos tempos");
  return createDepartureGroups(payload, station, network);
}

function createEstimatedState(station: Station, network: NetworkConfig): FavoriteDepartureState {
  return {
    groups: createDepartureGroups([], station, network),
    loading: false,
    estimatedFallback: true,
  };
}

function createLoadingStates(
  stations: Station[],
  network: NetworkConfig,
): Record<string, FavoriteDepartureState> {
  const loadingState: FavoriteDepartureState = {
    groups: [],
    loading: true,
    estimatedFallback: network.dataMode === "estimated",
  };
  return Object.fromEntries(stations.map((station) => [station.code, loadingState]));
}
