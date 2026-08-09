import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorState, LoadingState } from "@/components/ScreenState";
import { useCatalog } from "@/context/CatalogContext";
import { colors } from "@/theme";

export default function NetworkChoiceScreen() {
  const { networks, loading, error, reload } = useCatalog();

  if (loading && networks.length === 0) return <LoadingState label="A carregar redes…" />;
  if (error && networks.length === 0) {
    return <ErrorState message={error} onRetry={() => void reload()} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.brandBlock}>
          <Text style={styles.eyebrow}>METROLIVETIME</Text>
          <Text style={styles.title}>Que rede vais usar?</Text>
          <Text style={styles.subtitle}>
            Consulta estações, partidas e o estado das linhas.
          </Text>
        </View>

        <View style={styles.networks}>
          {networks.map((network) => (
            <Pressable
              key={network.id}
              accessibilityRole="button"
              onPress={() => router.push({
                pathname: "/[network]",
                params: { network: network.slug },
              })}
              style={({ pressed }) => [styles.networkCard, pressed && styles.networkCardPressed]}
            >
              <View style={styles.networkMarker} />
              <View style={styles.networkText}>
                <Text style={styles.networkName}>{network.label}</Text>
                <Text style={styles.networkMode}>
                  {network.dataMode === "live"
                    ? "Tempos em tempo real"
                    : "Horários estimados"}
                </Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.disclaimer}>
          Projeto independente, sem afiliação aos operadores de transporte.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingVertical: 30,
  },
  brandBlock: {
    marginTop: 42,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2.2,
  },
  title: {
    color: colors.text,
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1.2,
    marginTop: 10,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 17,
    lineHeight: 25,
    marginTop: 12,
    maxWidth: 320,
  },
  networks: {
    gap: 14,
  },
  networkCard: {
    minHeight: 94,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  networkCardPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  networkMarker: {
    width: 12,
    height: 50,
    backgroundColor: colors.primary,
    borderRadius: 999,
    marginRight: 16,
  },
  networkText: {
    flex: 1,
    gap: 5,
  },
  networkName: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "700",
  },
  networkMode: {
    color: colors.textMuted,
    fontSize: 14,
  },
  arrow: {
    color: colors.primary,
    fontSize: 36,
    fontWeight: "300",
  },
  disclaimer: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
});
