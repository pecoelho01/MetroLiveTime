export interface MobileSettings {
  darkMode: boolean;
  favoritesFirst: boolean;
  showStationCodes: boolean;
}

export const defaultMobileSettings: MobileSettings = {
  darkMode: false,
  favoritesFirst: false,
  showStationCodes: true,
};

export function parseMobileSettings(storedSettings: string | null): MobileSettings {
  if (!storedSettings) return defaultMobileSettings;

  const parsedSettings: unknown = JSON.parse(storedSettings);
  if (!isSettingsRecord(parsedSettings)) {
    throw new Error("As definições guardadas têm um formato inválido.");
  }

  return {
    darkMode: typeof parsedSettings.darkMode === "boolean"
      ? parsedSettings.darkMode
      : defaultMobileSettings.darkMode,
    favoritesFirst: typeof parsedSettings.favoritesFirst === "boolean"
      ? parsedSettings.favoritesFirst
      : defaultMobileSettings.favoritesFirst,
    showStationCodes: typeof parsedSettings.showStationCodes === "boolean"
      ? parsedSettings.showStationCodes
      : defaultMobileSettings.showStationCodes,
  };
}

function isSettingsRecord(settings: unknown): settings is Record<string, unknown> {
  return typeof settings === "object" && settings !== null && !Array.isArray(settings);
}
