import Constants from "expo-constants";
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNotifications } from "@/context/NotificationsContext";
import { useSettings, useTheme } from "@/context/SettingsContext";
import type { ColorPalette } from "@/theme";

const githubUrl = "https://github.com/pecoelhoo";
const feedbackUrl = "mailto:pmcoelho406@gmail.com?subject=Feedback%20MetroLiveTime";

export default function SettingsScreen() {
  const {
    darkMode,
    favoritesFirst,
    notificationLines,
    showStationCodes,
    loading,
    error: settingsError,
    updateSetting,
  } = useSettings();
  const {
    available: notificationsAvailable,
    busy: notificationsBusy,
    error: notificationsError,
    notificationsEnabled,
    openDeviceSettings,
    permission,
    setNotificationsEnabled,
  } = useNotifications();
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>PREFERÊNCIAS</Text>
          <Text style={styles.title}>Definições</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aspeto</Text>
          <SettingRow
            description="Usa cores escuras em todos os ecrãs da aplicação."
            disabled={loading}
            enabled={darkMode}
            label="Modo escuro"
            onChange={(enabled) => void updateSetting("darkMode", enabled)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notificações</Text>
          <SettingRow
            description={notificationsEnabled
              ? `${notificationLines.length} ${notificationLines.length === 1 ? "linha selecionada" : "linhas selecionadas"}. Usa os sinos no separador Linhas.`
              : notificationsAvailable
                ? "Recebe um aviso quando começa ou termina um problema numa linha selecionada."
                : "Disponível num development build Android e nas builds iOS da aplicação."}
            disabled={loading || notificationsBusy || !notificationsAvailable}
            enabled={notificationsEnabled}
            label="Alertas de linhas"
            onChange={(enabled) => void setNotificationsEnabled(enabled)}
          />
          {notificationsError ? (
            <Text accessibilityRole="alert" style={styles.error}>{notificationsError}</Text>
          ) : null}
          {notificationsAvailable && permission === "denied" ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => void openDeviceSettings()}
              style={({ pressed }) => pressed ? styles.settingsLinkPressed : undefined}
            >
              <Text style={styles.settingsLink}>Abrir definições do dispositivo ↗</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estações</Text>
          <SettingRow
            description="Coloca as estações guardadas no topo sem esconder as restantes."
            disabled={loading}
            enabled={favoritesFirst}
            label="Favoritos primeiro"
            onChange={(enabled) => void updateSetting("favoritesFirst", enabled)}
          />
          <SettingRow
            description="Apresenta o identificador técnico junto às linhas de cada estação."
            disabled={loading}
            enabled={showStationCodes}
            label="Mostrar códigos"
            onChange={(enabled) => void updateSetting("showStationCodes", enabled)}
          />
          {settingsError ? (
            <Text accessibilityRole="alert" style={styles.error}>{settingsError}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sobre</Text>
          <View style={styles.aboutCopy}>
            <Text style={styles.author}>MetroLiveTime</Text>
            <Text style={styles.paragraph}>
              Criada por Pedro Coelho para consultar rapidamente os próximos metros em Lisboa e
              no Porto, com uma interface simples e focada no essencial.
            </Text>
            <Text style={styles.paragraph}>
              Projeto independente, usando dados disponibilizados pelas APIs e fontes abertas dos
              operadores.
            </Text>
            <Text style={styles.version}>Versão {Constants.expoConfig?.version ?? "desconhecida"}</Text>
            <ExternalLink label="Código e autor no GitHub" url={githubUrl} />
            <ExternalLink label="Enviar feedback" url={feedbackUrl} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  description,
  disabled,
  enabled,
  label,
  onChange,
}: {
  description: string;
  disabled: boolean;
  enabled: boolean;
  label: string;
  onChange: (enabled: boolean) => void;
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingCopy}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Switch
        accessibilityLabel={label}
        disabled={disabled}
        onValueChange={onChange}
        thumbColor={colors.surface}
        trackColor={{ false: colors.borderStrong, true: colors.primary }}
        value={enabled}
      />
    </View>
  );
}

function ExternalLink({ label, url }: { label: string; url: string }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(url)}>
      {({ pressed }) => (
        <Text style={[styles.link, pressed && styles.linkPressed]}>{label} ↗</Text>
      )}
    </Pressable>
  );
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
  heading: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingBottom: 16,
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
    fontSize: 27,
    fontWeight: "800",
    marginTop: 8,
  },
  section: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingVertical: 20,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  settingRow: {
    minHeight: 86,
    flexDirection: "row",
    alignItems: "center",
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 16,
    paddingVertical: 14,
  },
  settingCopy: {
    flex: 1,
    gap: 5,
  },
  settingLabel: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  settingDescription: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 12,
  },
  aboutCopy: {
    gap: 13,
    paddingTop: 8,
  },
  author: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  paragraph: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 23,
  },
  version: {
    color: colors.textMuted,
    fontFamily: "monospace",
    fontSize: 12,
  },
  link: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "700",
    paddingVertical: 3,
    textDecorationLine: "underline",
  },
  linkPressed: {
    color: colors.primaryPressed,
  },
  settingsLink: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 12,
    textDecorationLine: "underline",
  },
  settingsLinkPressed: {
    opacity: 0.7,
  },
  });
}
