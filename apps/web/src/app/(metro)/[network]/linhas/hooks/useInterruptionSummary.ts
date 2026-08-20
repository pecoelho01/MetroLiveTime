"use client";

import { useEffect, useState } from "react";
import type { NetworkConfig } from "@/app/lib/metro/types";

export interface InterruptionMetrics {
  last24Hours: number;
  last7Days: number;
  last30Days: number;
}

export interface InterruptionSummary extends InterruptionMetrics {
  lines: Record<string, InterruptionMetrics>;
}

interface InterruptionSummaryState {
  summary: InterruptionSummary | null;
  loading: boolean;
}

export const emptyInterruptionMetrics: InterruptionMetrics = {
  last24Hours: 0,
  last7Days: 0,
  last30Days: 0,
};

export function useInterruptionSummary(
  network: NetworkConfig,
): InterruptionSummaryState {
  const [summary, setSummary] = useState<InterruptionSummary | null>(null);
  const [loading, setLoading] = useState(network.id === "lisbon");

  useEffect(() => {
    if (network.id !== "lisbon") {
      // A rede do Porto não disponibiliza este histórico remoto.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadSummary() {
      try {
        const response = await fetch("/api/interruptions");
        const payload = await response.json() as InterruptionSummary;
        if (response.ok && !cancelled) {
          setSummary(payload);
        }
      } catch {
        // O estado atual continua disponível sem o histórico.
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadSummary();
    return () => {
      cancelled = true;
    };
  }, [network.id]);

  return { summary, loading };
}
