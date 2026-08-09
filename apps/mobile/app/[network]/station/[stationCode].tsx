import { useLocalSearchParams, useNavigation } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getDepartures } from "@/api/client";
import type { DeparturesResponse, DepartureGroup } from "@/api/contracts";
import { LinePills } from "@/components/LinePills";
import { ErrorState, LoadingState } from "@/components/ScreenState";
import { isNetworkSlug, useCatalog } from "@/context/CatalogContext";
import { useFavorites } from "@/context/FavoritesContext";
import { colors, lineColor } from "@/theme";

export default function StationDeparturesScreen() {
  const parameters = useLocalSearchParams<{ network?: string; stationCode?: string }>();
  const navigation = useNavigation();
  const { findNetwork, loading: catalogLoading } = useCatalog();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [departures, setDepartures] = useState<DeparturesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const network = findNetwork(parameters.network);
  const station = network?.stations.find((candidate) => (
    candidate.code.toUpperCase() === parameters.stationCode?.toUpperCase()
  ));

  const refresh = useCallback(async () => {
    if (!isNetworkSlug(parameters.network) || !parameters.stationCode) return;
    setLoading(true);
    setError("");
    try {
      setDepartures(await getDepartures(parameters.network, parameters.stationCode));
    } catch (requestError) {
      setError(requestError instanceof Error
        ? requestError.message
        : "Não foi possível carregar as partidas.");
    } finally {
      setLoading(false);
    }
  }, [parameters.network, parameters.stationCode]);

  useEffect(() => {
    if (station) navigation.setOptions({ title: station.name });
  }, [navigation, station]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (catalogLoading && !network) return <LoadingState label="A carregar estação…" />;
  if (!network || !station || !isNetworkSlug(parameters.network)) {
    return <ErrorState message="A estação pedida não existe nesta rede." />;
  }
  if (loading && !departures) return <LoadingState label="A carregar partidas…" />;
  if (error && !departures) return <ErrorState message={error} onRetry={() => void refresh()} />;

  const favorite = isFavorite(network.slug, station.code);

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={(
          <RefreshControl
            refreshing={loading}
            onRefresh={() => void refresh()}
            tintColor={colors.primary}
          />
        )}
      >
        <View style={styles.stationHeader}>
          <View style={styles.stationIdentity}>
            <Text style={styles.stationName}>{station.name}</Text>
            <LinePills lines={station.lines} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            onPress={() => void toggleFavorite(network.slug, station.code)}
            style={({ pressed }) => [styles.favoriteButton, pressed && styles.pressed]}
          >
            <Text style={[styles.favoriteIcon, favorite && styles.favoriteActive]}>
              {favorite ? "★" : "☆"}
            </Text>
          </Pressable>
        </View>

        {departures?.source === "estimated" ? (
          <View style={styles.estimatedNotice}>
            <Text style={styles.estimatedTitle}>Tempos estimados</Text>
            <Text style={styles.estimatedText}>
              {departures.warning === "live_unavailable"
                ? "Os dados em tempo real estão temporariamente indisponíveis."
                : "O Metro do Porto não disponibiliza estes tempos em tempo real."}
            </Text>
          </View>
        ) : null}

        {error ? <Text style={styles.inlineError}>{error}</Text> : null}

        <View style={styles.groups}>
          {departures?.groups.map((group) => (
            <DepartureCard
              key={`${group.line}:${group.destination}`}
              group={group}
            />
          ))}
        </View>

        {departures?.groups.length === 0 ? (
          <Text style={styles.emptyMessage}>
            Não existem partidas previstas para esta estação neste momento.
          </Text>
        ) : null}

        {departures ? (
          <Text style={styles.updatedAt}>
            Atualizado às {formatUpdatedAt(departures.generatedAt)} · puxa para atualizar
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function DepartureCard({ group }: { group: DepartureGroup }) {
  return (
    <View style={styles.departureCard}>
      <View style={[styles.lineBar, { backgroundColor: lineColor(group.line) }]} />
      <View style={styles.departureContent}>
        <Text style={styles.destinationLabel}>Sentido</Text>
        <Text style={styles.destination}>{group.destination}</Text>
        <View style={styles.waits}>
          {group.trains.map((train, index) => (
            <View key={`${train.wait}:${index}`} style={styles.waitPill}>
              <Text style={styles.waitText}>{train.wait}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function formatUpdatedAt(timestamp: string): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime())
    ? "hora desconhecida"
    : date.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 18,
    paddingBottom: 36,
  },
  stationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  stationIdentity: {
    flex: 1,
    gap: 8,
  },
  stationName: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  favoriteButton: {
    alignItems: "center",
    justifyContent: "center",
    width: 54,
    height: 54,
  },
  favoriteIcon: {
    color: colors.textMuted,
    fontSize: 34,
  },
  favoriteActive: {
    color: "#D39200",
  },
  estimatedNotice: {
    backgroundColor: colors.warningBackground,
    borderRadius: 14,
    gap: 4,
    marginBottom: 16,
    padding: 14,
  },
  estimatedTitle: {
    color: colors.warning,
    fontSize: 15,
    fontWeight: "700",
  },
  estimatedText: {
    color: colors.warning,
    fontSize: 14,
    lineHeight: 20,
  },
  inlineError: {
    color: colors.danger,
    fontSize: 14,
    marginBottom: 14,
  },
  groups: {
    gap: 12,
  },
  departureCard: {
    minHeight: 132,
    flexDirection: "row",
    overflow: "hidden",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
  },
  lineBar: {
    width: 10,
  },
  departureContent: {
    flex: 1,
    padding: 16,
  },
  destinationLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  destination: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "700",
    marginTop: 3,
  },
  waits: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 15,
  },
  waitPill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  waitText: {
    color: colors.text,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    fontWeight: "700",
  },
  emptyMessage: {
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 23,
    paddingVertical: 30,
    textAlign: "center",
  },
  updatedAt: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 20,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.55,
  },
});
