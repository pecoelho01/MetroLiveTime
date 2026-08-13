import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getNetworks } from "@/api/client";
import type { Network, NetworkSlug } from "@/api/contracts";

interface CatalogContextValue {
  networks: Network[];
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
  findNetwork: (slug: string | undefined) => Network | null;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [networks, setNetworks] = useState<Network[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setNetworks(await getNetworks());
    } catch (requestError) {
      setError(requestError instanceof Error
        ? requestError.message
        : "Não foi possível carregar as redes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const contextValue = useMemo<CatalogContextValue>(() => ({
    networks,
    loading,
    error,
    reload,
    findNetwork: (slug) => networks.find((network) => network.slug === slug) ?? null,
  }), [error, loading, networks, reload]);

  return (
    <CatalogContext.Provider value={contextValue}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("useCatalog deve ser usado dentro de CatalogProvider.");
  return catalog;
}

export function isNetworkSlug(slug: string | undefined): slug is NetworkSlug {
  return slug === "lisboa" || slug === "porto";
}
