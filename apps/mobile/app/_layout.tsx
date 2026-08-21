import { SafeAreaProvider } from "react-native-safe-area-context";
import { CatalogProvider } from "@/context/CatalogContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { NotificationsProvider } from "@/context/NotificationsContext";
import { ThemedNavigation } from "@/components/ThemedNavigation";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <CatalogProvider>
        <FavoritesProvider>
          <SettingsProvider>
            <NotificationsProvider>
              <ThemedNavigation />
            </NotificationsProvider>
          </SettingsProvider>
        </FavoritesProvider>
      </CatalogProvider>
    </SafeAreaProvider>
  );
}
