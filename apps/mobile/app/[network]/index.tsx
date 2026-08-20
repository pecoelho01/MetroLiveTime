import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorState, LoadingState } from "@/components/ScreenState";
import { StationRow } from "@/components/StationRow";
import { isNetworkSlug, useCatalog } from "@/context/CatalogContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useSettings, useTheme } from "@/context/SettingsContext";
import type { ColorPalette } from "@/theme";

export default function StationListScreen() {
  const parameters = useLocalSearchParams<{ network?: string }>();
  const { findNetwork, loading, error, reload } = useCatalog();
  const { isFavorite, toggleFavorite, error: favoritesError } = useFavorites();
  const { favoritesFirst, showStationCodes } = useSettings();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [search, setSearch] = useState("");
  const network = findNetwork(parameters.network);

  const stations = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-PT");
    const matchingStations = !network
      ? []
      : network.stations.filter((station) => (
        !normalizedSearch
        || station.name.toLocaleLowerCase("pt-PT").includes(normalizedSearch)
        || station.lines.some((line) => line.toLocaleLowerCase("pt-PT").includes(normalizedSearch))
      ));

    if (!network || !favoritesFirst) return matchingStations;
    return [...matchingStations].sort((firstStation, secondStation) => (
      Number(isFavorite(network.slug, secondStation.code))
      - Number(isFavorite(network.slug, firstStation.code))
    ));
  }, [favoritesFirst, isFavorite, network, search]);

  if (loading && !network) return <LoadingState label="A carregar estações…" />;
  if (error && !network) return <ErrorState message={error} onRetry={() => void reload()} />;
  if (!network || !isNetworkSlug(parameters.network)) {
    return <ErrorState message="A rede pedida não existe." />;
  }

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <FlatList
        data={stations}
        keyExtractor={(station) => station.code}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={(
          <View style={styles.header}>
            <View style={styles.heading}>
              <Text style={styles.eyebrow}>{network.label}</Text>
              <Text style={styles.title}>Próximos metros</Text>
            </View>
            {network.dataMode === "estimated" ? (
              <View style={styles.estimatedNotice}>
                <Text style={styles.estimatedNoticeText}>
                  Os tempos do Porto são estimativas, não dados em tempo real.
                </Text>
              </View>
            ) : null}
            <View style={styles.stationPicker}>
              <Text style={styles.stationLabel}>Estação</Text>
              <TextInput
                accessibilityLabel="Pesquisar estações"
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
                onChangeText={setSearch}
                placeholder="Pesquisar ou escolher estação"
                placeholderTextColor={colors.textMuted}
                returnKeyType="search"
                style={styles.searchInput}
                value={search}
              />
            </View>
            <NavigationButton
              label="★ Ver estações favoritas"
              onPress={() => router.push({
                pathname: "/[network]/favorites",
                params: { network: network.slug },
              })}
            />
            {favoritesError ? <Text style={styles.storageError}>{favoritesError}</Text> : null}
            <Text style={styles.resultCount}>
              {stations.length} {stations.length === 1 ? "estação" : "estações"}
            </Text>
          </View>
        )}
        ListEmptyComponent={(
          <Text style={styles.emptyMessage}>Nenhuma estação corresponde à pesquisa.</Text>
        )}
        renderItem={({ item: station }) => (
          <StationRow
            station={station}
            favorite={isFavorite(network.slug, station.code)}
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

function NavigationButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
    >
      <Text style={styles.actionButtonLabel}>{label}</Text>
    </Pressable>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    gap: 16,
    padding: 20,
  },
  heading: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingBottom: 18,
  },
  eyebrow: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 8,
  },
  estimatedNotice: {
    backgroundColor: colors.warningBackground,
    borderColor: colors.warning,
    borderRadius: 2,
    borderWidth: 1,
    padding: 12,
  },
  estimatedNoticeText: {
    color: colors.warning,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  stationPicker: {
    gap: 7,
  },
  stationLabel: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  actionButton: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderColor: colors.text,
    borderRadius: 2,
    borderWidth: 1,
    minHeight: 42,
    justifyContent: "center",
    paddingHorizontal: 13,
  },
  actionButtonPressed: {
    opacity: 0.75,
  },
  actionButtonLabel: {
    color: colors.surface,
    fontFamily: "monospace",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  searchInput: {
    minHeight: 48,
    backgroundColor: colors.background,
    borderColor: colors.borderStrong,
    borderRadius: 2,
    borderWidth: 1,
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 14,
    paddingHorizontal: 13,
  },
  storageError: {
    color: colors.danger,
    fontSize: 13,
  },
  resultCount: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  emptyMessage: {
    color: colors.textMuted,
    fontSize: 16,
    padding: 28,
    textAlign: "center",
  },
  });
}
