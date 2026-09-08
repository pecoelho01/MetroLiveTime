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
    let cancelled = false;
    const activeControllers = new Map<string, AbortController>();

    const setStationState = (station: Station, state: FavoriteDepartureState) => {
      if (!cancelled) {
        setDepartures((current) => ({ ...current, [station.code]: state }));
      }
    };

    const loadStation = async (station: Station): Promise<void> => {
      activeControllers.get(station.code)?.abort();

      if (network.dataMode === "estimated") {
        setStationState(station, {
          groups: createDepartureGroups([], station, network),
          loading: false,
          estimatedFallback: true,
        });
        return;
      }

      const controller = new AbortController();
      activeControllers.set(station.code, controller);
      const timeout = window.setTimeout(
        () => controller.abort(),
        FAVORITE_DEPARTURES_TIMEOUT_MS,
      );

      try {
        const response = await fetch(
          `/api/waiting/${encodeURIComponent(station.code)}`,
          { cache: "no-store", signal: controller.signal },
        );
        const payload: unknown = await response.json();
        if (!response.ok) throw new Error("Falha nos tempos");
        const groups = createDepartureGroups(payload, station, network);
        setStationState(station, {
          groups,
          loading: false,
          estimatedFallback: !groups.some((group) => group.source === "live"),
        });
      } catch {
        if (activeControllers.get(station.code) !== controller) return;
        setStationState(station, {
          groups: createDepartureGroups([], station, network),
          loading: false,
          estimatedFallback: true,
        });
      } finally {
        window.clearTimeout(timeout);
        if (activeControllers.get(station.code) === controller) {
          activeControllers.delete(station.code);
        }
      }
    };

    const refresh = (force = false) => {
      if (!force && document.hidden) return;
      stations.forEach((station) => { void loadStation(station); });
    };

    const initial = Object.fromEntries(stations.map((station) => [station.code, {
      groups: [],
      loading: true,
      estimatedFallback: network.dataMode === "estimated",
    }]));
    // Os cartões são independentes: cada resposta atualiza apenas a sua estação.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDepartures(initial);
    refresh(true);

    const timer = window.setInterval(refresh, FAVORITE_DEPARTURES_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      activeControllers.forEach((controller) => controller.abort());
    };
  }, [network, stations]);

  return departures;
}
