import { router, useLocalSearchParams } from "expo-router";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorState, LoadingState } from "@/components/ScreenState";
import { StationRow } from "@/components/StationRow";
import { isNetworkSlug, useCatalog } from "@/context/CatalogContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useSettings, useTheme } from "@/context/SettingsContext";
import type { ColorPalette } from "@/theme";

export default function FavoritesScreen() {
  const parameters = useLocalSearchParams<{ network?: string }>();
  const { findNetwork, loading: catalogLoading } = useCatalog();
  const {
    loading: favoritesLoading,
    error,
    isFavorite,
    toggleFavorite,
  } = useFavorites();
  const network = findNetwork(parameters.network);
  const { showStationCodes } = useSettings();
  const { colors } = useTheme();
  const styles = createStyles(colors);

  if ((catalogLoading || favoritesLoading) && !network) {
    return <LoadingState label="A carregar favoritos…" />;
  }
  if (!network || !isNetworkSlug(parameters.network)) {
    return <ErrorState message="A rede pedida não existe." />;
  }

  const favoriteStations = network.stations.filter((station) => (
    isFavorite(network.slug, station.code)
  ));

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <FlatList
        data={favoriteStations}
        keyExtractor={(station) => station.code}
        ListHeaderComponent={error ? <Text style={styles.error}>{error}</Text> : null}
        ListEmptyComponent={(
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Ainda não há favoritos</Text>
            <Text style={styles.emptyMessage}>
              Usa a estrela junto de uma estação para a encontrares rapidamente aqui.
            </Text>
          </View>
        )}
        renderItem={({ item: station }) => (
          <StationRow
            station={station}
            favorite
            onOpen={() => router.push({
              pathname: "/[network]/station/[stationCode]",
              params: { network: network.slug, stationCode: station.code },
            })}
            onToggleFavorite={() => void toggleFavorite(network.slug, station.code)}
            showCode={showStationCodes}
          />
        )}
      />
    </SafeAreaView>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    padding: 18,
  },
  emptyState: {
    alignItems: "center",
    gap: 10,
    padding: 40,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  emptyMessage: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  });
}
