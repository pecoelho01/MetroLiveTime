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
import { useTheme } from "@/context/SettingsContext";
import { lineColor, statusColor, type ColorPalette } from "@/theme";

export default function LinesScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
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
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>Estado da rede · {network.shortLabel}</Text>
          <Text style={styles.title}>Linhas</Text>
        </View>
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
            <View
              key={lineStatus.line}
              style={[styles.lineCard, { borderLeftColor: lineColor(lineStatus.line, colors) }]}
            >
              <View style={styles.lineTop}>
                <TrainIcon color={lineColor(lineStatus.line, colors)} />
                <Text style={styles.lineName}>Linha {lineStatus.line}</Text>
              </View>
              <View style={styles.statusState}>
                <View
                  style={[styles.statusLed, { backgroundColor: statusColor(lineStatus.state, colors) }]}
                />
                <Text style={styles.lineStatus}>{lineStatus.label}</Text>
              </View>
              {lineStatus.reason ? (
                <Text style={styles.lineReason}>{lineStatus.reason}</Text>
              ) : null}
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

function TrainIcon({ color }: { color: string }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={[styles.trainIcon, { backgroundColor: color }]}>
      <View style={styles.trainBody}>
        <View style={styles.trainWindow} />
        <View style={styles.trainLights}>
          <View style={styles.trainLight} />
          <View style={styles.trainLight} />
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

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  heading: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    marginBottom: 18,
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
  notice: {
    backgroundColor: colors.warningBackground,
    borderColor: colors.warning,
    borderRadius: 2,
    borderWidth: 1,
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
    minHeight: 142,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 2,
    borderWidth: 1,
    borderLeftWidth: 6,
    gap: 10,
    padding: 18,
  },
  lineTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  trainIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  trainBody: {
    width: 22,
    height: 27,
    justifyContent: "space-between",
    borderColor: "white",
    borderRadius: 4,
    borderWidth: 2,
    padding: 4,
  },
  trainWindow: {
    height: 7,
    borderColor: "white",
    borderWidth: 1.5,
  },
  trainLights: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  trainLight: {
    width: 3,
    height: 3,
    backgroundColor: "white",
    borderRadius: 999,
  },
  lineName: {
    flex: 1,
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 19,
    fontWeight: "800",
  },
  statusState: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginLeft: 62,
  },
  statusLed: {
    width: 9,
    height: 9,
    borderRadius: 999,
  },
  lineStatus: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 18,
    fontWeight: "800",
  },
  lineReason: {
    color: colors.warning,
    backgroundColor: colors.warningBackground,
    borderColor: colors.warning,
    borderRadius: 2,
    borderWidth: 1,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
    marginLeft: 62,
    padding: 10,
  },
  updatedAt: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 20,
    textAlign: "center",
  },
  });
}
