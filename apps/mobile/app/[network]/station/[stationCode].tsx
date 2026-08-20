import { router, useLocalSearchParams } from "expo-router";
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
import { LineMarkers } from "@/components/LineMarkers";
import { ErrorState, LoadingState } from "@/components/ScreenState";
import { isNetworkSlug, useCatalog } from "@/context/CatalogContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useTheme } from "@/context/SettingsContext";
import { lineColor, type ColorPalette } from "@/theme";

export default function StationDeparturesScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const parameters = useLocalSearchParams<{ network?: string; stationCode?: string }>();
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
            <LineMarkers lines={station.lines} />
            <Text style={styles.stationName}>{station.name}</Text>
          </View>
        </View>

        <View style={styles.stationActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            accessibilityState={{ selected: favorite }}
            onPress={() => void toggleFavorite(network.slug, station.code)}
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
          >
            <Text style={[styles.actionLabel, favorite && styles.favoriteActive]}>
              {favorite ? "★ Guardada" : "☆ Guardar"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace({
              pathname: "/[network]",
              params: { network: network.slug },
            })}
            style={({ pressed }) => [
              styles.actionButton,
              styles.changeStationButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.actionLabel, styles.changeStationLabel]}>Mudar estação</Text>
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

        <View style={styles.detailTabs}>
          <Text style={styles.activeTab}>Tempos</Text>
        </View>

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
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={styles.departureGroup}>
      <View style={[styles.lineAccent, { backgroundColor: lineColor(group.line, colors) }]} />
      <View style={styles.directionHeader}>
        <View style={styles.directionTitle}>
          <Text style={styles.destinationLabel}>Sentido</Text>
          <Text style={styles.destination}>{group.destination}</Text>
        </View>
        <Text style={styles.sourceBadge}>
          {group.source === "live" ? "Ao vivo" : "Estimado"}
        </Text>
      </View>
      <View style={styles.trainTimes}>
        {group.trains.map((train, index) => (
          <View
            key={`${train.wait}:${index}`}
            style={[styles.trainTime, index > 0 && styles.trainTimeDivider]}
          >
            <Text style={styles.trainLabel}>{departurePositionLabel(index)}</Text>
            <Text style={styles.waitText}>{train.wait}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function departurePositionLabel(index: number): string {
  if (index === 0) return "Próximo";
  if (index === 1) return "Seguinte";
  if (index === 2) return "Depois";
  return `Partida ${index + 1}`;
}

function formatUpdatedAt(timestamp: string): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime())
    ? "hora desconhecida"
    : date.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    backgroundColor: colors.surface,
    padding: 20,
    paddingBottom: 36,
  },
  stationHeader: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingBottom: 18,
  },
  stationIdentity: {
    gap: 12,
  },
  stationName: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 28,
    fontWeight: "800",
  },
  stationActions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 18,
    marginTop: 12,
  },
  actionButton: {
    minHeight: 38,
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderRadius: 2,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  actionLabel: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  changeStationButton: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  changeStationLabel: {
    color: colors.surface,
  },
  favoriteActive: {
    color: colors.primary,
  },
  estimatedNotice: {
    backgroundColor: colors.warningBackground,
    borderColor: colors.warning,
    borderRadius: 2,
    borderWidth: 1,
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
    gap: 20,
  },
  detailTabs: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    marginBottom: 18,
  },
  activeTab: {
    alignSelf: "flex-start",
    color: colors.text,
    borderBottomColor: colors.text,
    borderBottomWidth: 3,
    fontFamily: "monospace",
    fontSize: 11,
    fontWeight: "800",
    paddingBottom: 10,
    textTransform: "uppercase",
  },
  departureGroup: {
    backgroundColor: colors.surface,
  },
  lineAccent: {
    height: 5,
    width: "72%",
  },
  directionHeader: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    gap: 12,
    paddingHorizontal: 2,
    paddingVertical: 10,
  },
  directionTitle: {
    flex: 1,
  },
  destinationLabel: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  destination: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 20,
    marginTop: 4,
  },
  sourceBadge: {
    color: colors.primary,
    fontFamily: "monospace",
    fontSize: 9,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  trainTimes: {
    flexDirection: "row",
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  trainTime: {
    flex: 1,
    minHeight: 94,
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 14,
  },
  trainTimeDivider: {
    borderLeftColor: colors.border,
    borderLeftWidth: 1,
  },
  trainLabel: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 9,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  waitText: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 22,
    fontVariant: ["tabular-nums"],
    fontWeight: "800",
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
}
