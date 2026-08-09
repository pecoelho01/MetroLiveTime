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
import { colors } from "@/theme";

export default function StationListScreen() {
  const parameters = useLocalSearchParams<{ network?: string }>();
  const { findNetwork, loading, error, reload } = useCatalog();
  const { isFavorite, toggleFavorite, error: favoritesError } = useFavorites();
  const [search, setSearch] = useState("");
  const network = findNetwork(parameters.network);

  const stations = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-PT");
    if (!network || !normalizedSearch) return network?.stations ?? [];
    return network.stations.filter((station) => (
      station.name.toLocaleLowerCase("pt-PT").includes(normalizedSearch)
      || station.lines.some((line) => line.toLocaleLowerCase("pt-PT").includes(normalizedSearch))
    ));
  }, [network, search]);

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
            <Text style={styles.networkName}>{network.label}</Text>
            {network.dataMode === "estimated" ? (
              <View style={styles.estimatedNotice}>
                <Text style={styles.estimatedNoticeText}>
                  Os tempos do Porto são estimativas, não dados em tempo real.
                </Text>
              </View>
            ) : null}
            <View style={styles.actions}>
              <NavigationButton
                label="★ Favoritos"
                onPress={() => router.push({
                  pathname: "/[network]/favorites",
                  params: { network: network.slug },
                })}
              />
              <NavigationButton
                label="● Linhas"
                onPress={() => router.push({
                  pathname: "/[network]/lines",
                  params: { network: network.slug },
                })}
              />
            </View>
            <TextInput
              accessibilityLabel="Pesquisar estações"
              autoCapitalize="none"
              autoCorrect={false}
              clearButtonMode="while-editing"
              onChangeText={setSearch}
              placeholder="Pesquisar estação ou linha"
              placeholderTextColor={colors.textMuted}
              returnKeyType="search"
              style={styles.searchInput}
              value={search}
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
          />
        )}
      />
    </SafeAreaView>
  );
}

function NavigationButton({ label, onPress }: { label: string; onPress: () => void }) {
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    gap: 14,
    padding: 18,
  },
  networkName: {
    color: colors.text,
    fontSize: 27,
    fontWeight: "800",
  },
  estimatedNotice: {
    backgroundColor: colors.warningBackground,
    borderRadius: 12,
    padding: 12,
  },
  estimatedNoticeText: {
    color: colors.warning,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  actionButtonPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  actionButtonLabel: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  searchInput: {
    minHeight: 52,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: 16,
  },
  storageError: {
    color: colors.danger,
    fontSize: 13,
  },
  resultCount: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  emptyMessage: {
    color: colors.textMuted,
    fontSize: 16,
    padding: 28,
    textAlign: "center",
  },
});
