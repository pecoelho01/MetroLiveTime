import { useLocalSearchParams } from "expo-router";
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
import { getLineStatus } from "@/api/client";
import type { StatusResponse } from "@/api/contracts";
import { ErrorState, LoadingState } from "@/components/ScreenState";
import { isNetworkSlug, useCatalog } from "@/context/CatalogContext";
import { useNotifications } from "@/context/NotificationsContext";
import { useTheme } from "@/context/SettingsContext";
import { lineColor, statusColor, type ColorPalette } from "@/theme";

export default function LinesScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const parameters = useLocalSearchParams<{ network?: string }>();
  const { findNetwork, loading: catalogLoading } = useCatalog();
  const {
    available: notificationsAvailable,
    busy: notificationsBusy,
    error: notificationsError,
    isLineSubscribed,
    notificationsEnabled,
    supportsLineNotifications,
    toggleLineSubscription,
  } = useNotifications();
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
        {supportsLineNotifications(network.slug) && !notificationsEnabled ? (
          <View style={styles.notificationNotice}>
            <Text style={styles.notificationNoticeTitle}>Alertas desativados</Text>
            <Text style={styles.notificationNoticeText}>
              {notificationsAvailable
                ? "Ativa as notificações nas Definições para poderes seguir linhas com o sino."
                : "Os alertas push exigem um development build no Android."}
            </Text>
          </View>
        ) : null}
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
                <LineNotificationButton
                  disabled={
                    notificationsBusy
                    || !notificationsAvailable
                    || !notificationsEnabled
                    || !supportsLineNotifications(network.slug)
                  }
                  line={lineStatus.line}
                  onPress={() => void toggleLineSubscription(network.slug, lineStatus.line)}
                  subscribed={isLineSubscribed(network.slug, lineStatus.line)}
                />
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

        {notificationsError ? (
          <Text accessibilityRole="alert" style={styles.inlineError}>{notificationsError}</Text>
        ) : null}

        {status ? (
          <Text style={styles.updatedAt}>
            Atualizado às {formatUpdatedAt(status.generatedAt)} · puxa para atualizar
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function LineNotificationButton({
  disabled,
  line,
  onPress,
  subscribed,
}: {
  disabled: boolean;
  line: string;
  onPress: () => void;
  subscribed: boolean;
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const label = subscribed
    ? `Desativar alertas da Linha ${line}`
    : `Ativar alertas da Linha ${line}`;

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ checked: subscribed, disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.notificationButton,
        subscribed && styles.notificationButtonActive,
        disabled && styles.notificationButtonDisabled,
        pressed && styles.notificationButtonPressed,
      ]}
    >
      <BellIcon color={subscribed ? colors.surface : colors.textMuted} />
    </Pressable>
  );
}

function BellIcon({ color }: { color: string }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={styles.bellIcon}>
      <View style={[styles.bellDome, { borderColor: color }]} />
      <View style={[styles.bellBase, { backgroundColor: color }]} />
      <View style={[styles.bellClapper, { backgroundColor: color }]} />
    </View>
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
  notificationNotice: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
    borderRadius: 2,
    borderWidth: 1,
    gap: 5,
    marginBottom: 16,
    padding: 14,
  },
  notificationNoticeTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  notificationNoticeText: {
    color: colors.textMuted,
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
  notificationButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderColor: colors.borderStrong,
    borderRadius: 22,
    borderWidth: 1,
  },
  notificationButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  notificationButtonDisabled: {
    opacity: 0.4,
  },
  notificationButtonPressed: {
    opacity: 0.7,
  },
  bellIcon: {
    width: 18,
    height: 22,
    alignItems: "center",
  },
  bellDome: {
    width: 14,
    height: 15,
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 2,
  },
  bellBase: {
    width: 18,
    height: 2,
    borderRadius: 2,
  },
  bellClapper: {
    width: 5,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    marginTop: 1,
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
