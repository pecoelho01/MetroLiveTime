import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { NetworkSlug } from "@/api/contracts";

const FAVORITES_STORAGE_KEY = "metrolivetime.mobile.favorites.v1";

interface FavoritesContextValue {
  favorites: string[];
  loading: boolean;
  error: string;
  isFavorite: (network: NetworkSlug, stationCode: string) => boolean;
  toggleFavorite: (network: NetworkSlug, stationCode: string) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const favoritesRef = useRef<string[]>([]);

  useEffect(() => {
    async function loadFavorites() {
      try {
        const storedFavorites = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
        const parsedFavorites: unknown = storedFavorites ? JSON.parse(storedFavorites) : [];
        if (!Array.isArray(parsedFavorites) || !parsedFavorites.every((entry) => typeof entry === "string")) {
          throw new Error("Os favoritos guardados têm um formato inválido.");
        }
        favoritesRef.current = parsedFavorites;
        setFavorites(parsedFavorites);
      } catch {
        setError("Não foi possível carregar os favoritos guardados.");
      } finally {
        setLoading(false);
      }
    }

    void loadFavorites();
  }, []);

  const toggleFavorite = useCallback(async (network: NetworkSlug, stationCode: string) => {
    const key = favoriteKey(network, stationCode);
    const previousFavorites = favoritesRef.current;
    const nextFavorites = previousFavorites.includes(key)
      ? previousFavorites.filter((favorite) => favorite !== key)
      : [...previousFavorites, key];

    favoritesRef.current = nextFavorites;
    setFavorites(nextFavorites);
    setError("");

    try {
      await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(nextFavorites));
    } catch {
      favoritesRef.current = previousFavorites;
      setFavorites(previousFavorites);
      setError("Não foi possível guardar a alteração aos favoritos.");
    }
  }, []);

  const contextValue = useMemo<FavoritesContextValue>(() => ({
    favorites,
    loading,
    error,
    isFavorite: (network, stationCode) => favorites.includes(favoriteKey(network, stationCode)),
    toggleFavorite,
  }), [error, favorites, loading, toggleFavorite]);

  return (
    <FavoritesContext.Provider value={contextValue}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextValue {
  const favorites = useContext(FavoritesContext);
  if (!favorites) throw new Error("useFavorites deve ser usado dentro de FavoritesProvider.");
  return favorites;
}

export function favoriteKey(network: NetworkSlug, stationCode: string): string {
  return `${network}:${stationCode.toUpperCase()}`;
}
