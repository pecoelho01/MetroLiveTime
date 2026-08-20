"use client";

import { useCallback, useEffect, useState } from "react";
import { createDepartureGroups, type DepartureGroup } from "@/app/(metro)/[network]/lib/departures";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

interface DeparturesState {
  groups: DepartureGroup[];
  loading: boolean;
  estimatedFallback: boolean;
  updatedAt: Date | null;
  refresh: () => Promise<void>;
}

export function useDepartures(
  station: Station | null,
  network: NetworkConfig,
): DeparturesState {
  const [groups, setGroups] = useState<DepartureGroup[]>([]);
  const [loading, setLoading] = useState(Boolean(station));
  const [estimatedFallback, setEstimatedFallback] = useState(network.dataMode === "estimated");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    if (!station) {
      setGroups([]);
      return;
    }

    setLoading(true);
    if (network.dataMode === "estimated") {
      setGroups(createDepartureGroups([], station, network));
      setEstimatedFallback(true);
      setUpdatedAt(new Date());
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/waiting/${encodeURIComponent(station.code)}`, {
        cache: "no-store",
      });
      const payload: unknown = await response.json();
      if (!response.ok) throw new Error("Não foi possível consultar os tempos reais.");

      const nextGroups = createDepartureGroups(payload, station, network);
      setGroups(nextGroups);
      setEstimatedFallback(!nextGroups.some((group) => group.source === "live"));
      setUpdatedAt(new Date());
    } catch {
      setGroups(createDepartureGroups([], station, network));
      setEstimatedFallback(true);
      setUpdatedAt(new Date());
    } finally {
      setLoading(false);
    }
  }, [network, station]);

  useEffect(() => {
    // Inicia a sincronização e o polling sempre que muda a estação selecionada.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    if (!station) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [refresh, station]);

  return { groups, loading, estimatedFallback, updatedAt, refresh };
}
