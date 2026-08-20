import { Redirect, router, Tabs, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, type ColorValue } from "react-native";
import { isNetworkAvailable } from "@/networkAvailability";
import { useTheme } from "@/context/SettingsContext";
import type { ColorPalette } from "@/theme";

export default function NetworkLayout() {
  const { network } = useLocalSearchParams<{ network?: string }>();
  const { colors } = useTheme();
  const styles = createStyles(colors);

  if (!isNetworkAvailable(network)) {
    return <Redirect href="/" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerTitleStyle: styles.headerTitle,
        headerLeft: () => <SwitchNetworkButton />,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          href: network ? { pathname: "/[network]", params: { network } } : null,
          title: "Início",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} focused={focused} symbol="⌂" />
          ),
        }}
      />
      <Tabs.Screen
        name="lines"
        options={{
          href: network ? { pathname: "/[network]/lines", params: { network } } : null,
          title: "Linhas",
          tabBarLabel: "Linha",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} focused={focused} symbol="☷" />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          href: network ? { pathname: "/[network]/settings", params: { network } } : null,
          title: "Definições",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} focused={focused} symbol="⚙" />
          ),
        }}
      />
      <Tabs.Screen name="favorites" options={{ href: null, title: "Favoritos" }} />
      <Tabs.Screen
        name="station/[stationCode]"
        options={{ href: null, title: "Partidas" }}
      />
    </Tabs>
  );
}

function SwitchNetworkButton() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.replace("/")}
      style={({ pressed }) => [styles.switchButton, pressed && styles.switchButtonPressed]}
    >
      <Text style={styles.switchButtonLabel}>Mudar metro</Text>
    </Pressable>
  );
}

function TabIcon({
  color,
  focused,
  symbol,
}: {
  color: ColorValue;
  focused: boolean;
  symbol: string;
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <Text style={[styles.tabIcon, { color }, focused && styles.tabIconActive]}>
      {symbol}
    </Text>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
  headerTitle: {
    fontFamily: "monospace",
    fontSize: 17,
    fontWeight: "800",
  },
  switchButton: {
    minHeight: 34,
    justifyContent: "center",
    backgroundColor: colors.text,
    borderColor: colors.text,
    borderRadius: 2,
    borderWidth: 1,
    marginLeft: 14,
    paddingHorizontal: 11,
  },
  switchButtonPressed: {
    opacity: 0.75,
  },
  switchButtonLabel: {
    color: colors.surface,
    fontFamily: "monospace",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  tabBar: {
    height: 80,
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    paddingBottom: 18,
    paddingTop: 7,
  },
  tabBarLabel: {
    fontFamily: "monospace",
    fontSize: 11,
    fontWeight: "800",
  },
  tabIcon: {
    fontFamily: "monospace",
    fontSize: 21,
    lineHeight: 24,
  },
  tabIconActive: {
    fontWeight: "800",
  },
  });
}
