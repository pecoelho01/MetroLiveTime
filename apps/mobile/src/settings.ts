export interface MobileSettings {
  darkMode: boolean;
  favoritesFirst: boolean;
  notificationLines: string[];
  notificationPermissionPrompted: boolean;
  notificationsEnabled: boolean;
  showStationCodes: boolean;
}

export const defaultMobileSettings: MobileSettings = {
  darkMode: false,
  favoritesFirst: false,
  notificationLines: [],
  notificationPermissionPrompted: false,
  notificationsEnabled: false,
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
    notificationLines: parseNotificationLines(parsedSettings.notificationLines),
    notificationPermissionPrompted:
      typeof parsedSettings.notificationPermissionPrompted === "boolean"
        ? parsedSettings.notificationPermissionPrompted
        : defaultMobileSettings.notificationPermissionPrompted,
    notificationsEnabled: typeof parsedSettings.notificationsEnabled === "boolean"
      ? parsedSettings.notificationsEnabled
      : defaultMobileSettings.notificationsEnabled,
    showStationCodes: typeof parsedSettings.showStationCodes === "boolean"
      ? parsedSettings.showStationCodes
      : defaultMobileSettings.showStationCodes,
  };
}

function parseNotificationLines(notificationLines: unknown): string[] {
  if (!Array.isArray(notificationLines)) return defaultMobileSettings.notificationLines;

  return [...new Set(notificationLines.filter((line): line is string => (
    typeof line === "string" && /^lisboa:[^:]+$/.test(line)
  )))];
}

function isSettingsRecord(settings: unknown): settings is Record<string, unknown> {
  return typeof settings === "object" && settings !== null && !Array.isArray(settings);
}
