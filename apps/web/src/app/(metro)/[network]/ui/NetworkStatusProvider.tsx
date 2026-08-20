"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { NetworkConfig } from "@/app/lib/metro/types";
import { parseLisbonStatus, type LineStatus } from "@/app/(metro)/[network]/lib/status-utils";

interface NetworkStatusValue {
  lines: LineStatus[];
  loading: boolean;
  error: boolean;
  refresh: () => Promise<void>;
}

const NetworkStatusContext = createContext<NetworkStatusValue | null>(null);

export function NetworkStatusProvider({
  network,
  children,
}: {
  network: NetworkConfig;
  children: ReactNode;
}) {
  const [lines, setLines] = useState<LineStatus[]>(() => {
    return network.dataMode === "estimated"
      ? network.statusLines.map((line) => ({ line, value: "Estimado" }))
      : [];
  });
  const [loading, setLoading] = useState(network.dataMode === "live");
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    if (network.dataMode === "estimated") return;

    try {
      setError(false);
      const response = await fetch("/api/status", { cache: "no-store" });
      const payload: unknown = await response.json();
      if (!response.ok) throw new Error("Não foi possível consultar o estado da rede.");
      setLines(parseLisbonStatus(payload));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [network.dataMode]);

  useEffect(() => {
    // Inicia a consulta remota e mantém o estado da rede sincronizado por polling.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 30_000);

    return () => window.clearInterval(timer);
  }, [refresh]);

  const value = useMemo(() => ({ lines, loading, error, refresh }), [lines, loading, error, refresh]);

  return (
    <NetworkStatusContext.Provider value={value}>
      {children}
    </NetworkStatusContext.Provider>
  );
}

export function useNetworkStatus(): NetworkStatusValue {
  const context = useContext(NetworkStatusContext);
  if (!context) throw new Error("useNetworkStatus tem de ser usado dentro de NetworkStatusProvider.");
  return context;
}
