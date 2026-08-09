import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getLineStatus } from "@/api/client";
import type { StatusResponse } from "@/api/contracts";
import { ErrorState, LoadingState } from "@/components/ScreenState";
import { isNetworkSlug, useCatalog } from "@/context/CatalogContext";
import { colors, lineColor, statusColor } from "@/theme";

export default function LinesScreen() {
  const parameters = useLocalSearchParams<{ network?: string }>();
  const { findNetwork, loading: catalogLoading } = useCatalog();
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const network = findNetwork(parameters.network);

  const refresh = useCallback(async () => {
    if (!isNetworkSlug(parameters.network)) return;
    setLoading(true);
    setError("");
    try {
      setStatus(await getLineStatus(parameters.network));
    } catch (requestError) {
      setError(requestError instanceof Error
        ? requestError.message
        : "Não foi possível carregar o estado das linhas.");
    } finally {
      setLoading(false);
    }
  }, [parameters.network]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (catalogLoading && !network) return <LoadingState label="A carregar linhas…" />;
  if (!network || !isNetworkSlug(parameters.network)) {
    return <ErrorState message="A rede pedida não existe." />;
  }
  if (loading && !status) return <LoadingState label="A carregar estado das linhas…" />;
  if (error && !status) return <ErrorState message={error} onRetry={() => void refresh()} />;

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
        <Text style={styles.title}>{network.label}</Text>
        {status?.availability === "unavailable" ? (
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Informação em tempo real indisponível</Text>
            <Text style={styles.noticeText}>
              A app não assume que as linhas do Porto estão operacionais.
            </Text>
          </View>
        ) : null}
        {error ? <Text style={styles.inlineError}>{error}</Text> : null}

        <View style={styles.lines}>
          {status?.lines.map((lineStatus) => (
            <View key={lineStatus.line} style={styles.lineCard}>
              <View style={[styles.lineMarker, { backgroundColor: lineColor(lineStatus.line) }]}>
                <Text style={styles.lineMarkerText}>{lineStatus.line}</Text>
              </View>
              <View style={styles.lineDetails}>
                <Text style={styles.lineName}>Linha {lineStatus.line}</Text>
                <Text style={[styles.lineStatus, { color: statusColor(lineStatus.state) }]}>
                  {lineStatus.label}
                </Text>
                {lineStatus.reason ? (
                  <Text style={styles.lineReason}>{lineStatus.reason}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>

        {status ? (
          <Text style={styles.updatedAt}>
            Atualizado às {formatUpdatedAt(status.generatedAt)} · puxa para atualizar
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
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
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 16,
  },
  notice: {
    backgroundColor: colors.warningBackground,
    borderRadius: 14,
    gap: 5,
    marginBottom: 16,
    padding: 14,
  },
  noticeTitle: {
    color: colors.warning,
    fontSize: 15,
    fontWeight: "700",
  },
  noticeText: {
    color: colors.warning,
    fontSize: 14,
    lineHeight: 20,
  },
  inlineError: {
    color: colors.danger,
    fontSize: 14,
    marginBottom: 14,
  },
  lines: {
    gap: 12,
  },
  lineCard: {
    minHeight: 96,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
  },
  lineMarker: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    marginRight: 14,
  },
  lineMarkerText: {
    color: "white",
    fontSize: 13,
    fontWeight: "800",
  },
  lineDetails: {
    flex: 1,
  },
  lineName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  lineStatus: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 4,
  },
  lineReason: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  updatedAt: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 20,
    textAlign: "center",
  },
});
