import { SafeAreaProvider } from "react-native-safe-area-context";
import { CatalogProvider } from "@/context/CatalogContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { ThemedNavigation } from "@/components/ThemedNavigation";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <CatalogProvider>
        <FavoritesProvider>
          <SettingsProvider>
            <ThemedNavigation />
          </SettingsProvider>
        </FavoritesProvider>
      </CatalogProvider>
    </SafeAreaProvider>
  );
}
