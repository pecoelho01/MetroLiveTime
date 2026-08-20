import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ErrorState, LoadingState } from "@/components/ScreenState";
import { useCatalog } from "@/context/CatalogContext";
import { useTheme } from "@/context/SettingsContext";
import { isNetworkAvailable } from "@/networkAvailability";
import type { ColorPalette } from "@/theme";

export default function NetworkChoiceScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { networks, loading, error, reload } = useCatalog();

  if (loading && networks.length === 0) return <LoadingState label="A carregar redes…" />;
  if (error && networks.length === 0) {
    return <ErrorState message={error} onRetry={() => void reload()} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.brandBlock}>
          <Text style={styles.eyebrow}>MetroLiveTime</Text>
          <Text style={styles.title}>Qual rede?</Text>
          <Text style={styles.subtitle}>Escolhe a rede que queres consultar.</Text>
        </View>

        <View style={styles.networks}>
          {networks.map((network) => {
            const networkAvailable = isNetworkAvailable(network.slug);

            return (
              <Pressable
                key={network.id}
                accessibilityRole="button"
                accessibilityState={{ disabled: !networkAvailable }}
                disabled={!networkAvailable}
                onPress={() => router.push({
                  pathname: "/[network]",
                  params: { network: network.slug },
                })}
                style={({ pressed }) => [
                  styles.networkOption,
                  !networkAvailable && styles.networkUnavailable,
                  pressed && styles.networkPressed,
                ]}
              >
                <View style={styles.networkText}>
                  <Text style={styles.networkName}>{network.label}</Text>
                  <Text style={styles.networkMode}>
                    {networkAvailable
                      ? (network.dataMode === "live" ? "Tempos reais" : "Horários estimados")
                      : "Em manutenção, volta em breve"}
                  </Text>
                </View>
                <Text style={styles.arrow}>{networkAvailable ? "›" : "—"}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.disclaimer}>
          Projeto independente, sem afiliação aos operadores de transporte.
        </Text>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  brandBlock: {
    marginBottom: 40,
  },
  eyebrow: {
    color: colors.primary,
    fontFamily: "monospace",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
  },
  title: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 40,
    fontWeight: "800",
    letterSpacing: -1,
    marginTop: 8,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 14,
  },
  networks: {
    borderBottomColor: colors.borderStrong,
    borderBottomWidth: 1,
    borderTopColor: colors.borderStrong,
    borderTopWidth: 1,
  },
  networkOption: {
    minHeight: 132,
    flexDirection: "row",
    alignItems: "center",
    borderColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 4,
    paddingVertical: 20,
  },
  networkPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  networkUnavailable: {
    backgroundColor: colors.surfaceMuted,
    opacity: 0.65,
  },
  networkText: {
    flex: 1,
    alignSelf: "stretch",
    justifyContent: "space-between",
  },
  networkName: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 28,
  },
  networkMode: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  arrow: {
    color: colors.textMuted,
    fontSize: 32,
    fontWeight: "300",
    marginLeft: 12,
  },
  disclaimer: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 40,
    textAlign: "center",
  },
  });
}
