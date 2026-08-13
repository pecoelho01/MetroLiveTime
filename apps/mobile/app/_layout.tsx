import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CatalogProvider } from "@/context/CatalogContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { colors } from "@/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <CatalogProvider>
        <FavoritesProvider>
          <StatusBar style="auto" />
          <Stack
            screenOptions={{
              contentStyle: { backgroundColor: colors.background },
              headerStyle: { backgroundColor: colors.surface },
              headerTintColor: colors.text,
              headerShadowVisible: false,
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="[network]" options={{ headerShown: false }} />
          </Stack>
        </FavoritesProvider>
      </CatalogProvider>
    </SafeAreaProvider>
  );
}
