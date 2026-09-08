"use client";

import { useEffect, useState } from "react";
import { createDepartureGroups, type DepartureGroup } from "@/app/(metro)/[network]/lib/departures";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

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
    const initial = Object.fromEntries(stations.map((station) => [station.code, {
      groups: [], loading: true, estimatedFallback: network.dataMode === "estimated",
    }]));
    // Os cartões são independentes: uma resposta inválida ou falhada não bloqueia as restantes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDepartures(initial);

    void Promise.all(stations.map(async (station) => {
      if (network.dataMode === "estimated") {
        return [station.code, {
          groups: createDepartureGroups([], station, network),
          loading: false,
          estimatedFallback: true,
        }] as const;
      }

      try {
        const response = await fetch(`/api/waiting/${encodeURIComponent(station.code)}`, { cache: "no-store" });
        const payload: unknown = await response.json();
        if (!response.ok) throw new Error("Falha nos tempos");
        const groups = createDepartureGroups(payload, station, network);
        return [station.code, { groups, loading: false, estimatedFallback: !groups.some((group) => group.source === "live") }] as const;
      } catch {
        return [station.code, {
          groups: createDepartureGroups([], station, network),
          loading: false,
          estimatedFallback: true,
        }] as const;
      }
    })).then((entries) => {
      if (!cancelled) setDepartures(Object.fromEntries(entries));
    });

    return () => { cancelled = true; };
  }, [network, stations]);

  return departures;
}
