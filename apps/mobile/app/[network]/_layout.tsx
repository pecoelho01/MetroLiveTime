import { Stack } from "expo-router";
import { colors } from "@/theme";

export default function NetworkLayout() {
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Estações" }} />
      <Stack.Screen name="favorites" options={{ title: "Favoritos" }} />
      <Stack.Screen name="lines" options={{ title: "Estado das linhas" }} />
      <Stack.Screen name="station/[stationCode]" options={{ title: "Partidas" }} />
    </Stack>
  );
}
