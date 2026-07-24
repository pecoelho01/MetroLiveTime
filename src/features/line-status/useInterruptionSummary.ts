"use client";

import { useEffect, useState } from "react";
import type { NetworkConfig } from "@/networks/types";

export interface InterruptionMetrics {
  last24Hours: number;
  last7Days: number;
  last30Days: number;
}

export interface InterruptionSummary extends InterruptionMetrics {
  lines: Record<string, InterruptionMetrics>;
}

export const emptyInterruptionMetrics: InterruptionMetrics = {
  last24Hours: 0,
  last7Days: 0,
  last30Days: 0,
};

export function useInterruptionSummary(
  network: NetworkConfig,
): InterruptionSummary | null {
  const [summary, setSummary] = useState<InterruptionSummary | null>(null);

  useEffect(() => {
    if (network.id !== "lisbon") {
      return;
    }

    async function loadSummary() {
      try {
        const response = await fetch("/api/interruptions");
        const payload = await response.json() as InterruptionSummary;
        if (response.ok) {
          setSummary(payload);
        }
      } catch {
        // O estado atual continua disponível sem o histórico.
      }
    }

    void loadSummary();
  }, [network.id]);

  return summary;
}
