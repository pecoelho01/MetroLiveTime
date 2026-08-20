import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  defaultMobileSettings,
  parseMobileSettings,
  type MobileSettings,
} from "@/settings";
import { darkColors, lightColors } from "@/theme";

const SETTINGS_STORAGE_KEY = "metrolivetime.mobile.settings.v1";

interface SettingsContextValue extends MobileSettings {
  loading: boolean;
  error: string;
  updateSetting: <Setting extends keyof MobileSettings>(
    setting: Setting,
    enabled: MobileSettings[Setting],
  ) => Promise<boolean>;
  updateSettings: (changes: Partial<MobileSettings>) => Promise<boolean>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(defaultMobileSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const settingsRef = useRef(settings);

  useEffect(() => {
    async function loadSettings() {
      try {
        const storedSettings = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
        const nextSettings = parseMobileSettings(storedSettings);
        settingsRef.current = nextSettings;
        setSettings(nextSettings);
      } catch {
        setError("Não foi possível carregar as definições guardadas.");
      } finally {
        setLoading(false);
      }
    }

    void loadSettings();
  }, []);

  const updateSettings = useCallback(async (changes: Partial<MobileSettings>) => {
    const previousSettings = settingsRef.current;
    const nextSettings = { ...previousSettings, ...changes };

    settingsRef.current = nextSettings;
    setSettings(nextSettings);
    setError("");

    try {
      await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings));
      return true;
    } catch {
      settingsRef.current = previousSettings;
      setSettings(previousSettings);
      setError("Não foi possível guardar a alteração às definições.");
      return false;
    }
  }, []);

  const updateSetting = useCallback(async <Setting extends keyof MobileSettings>(
    setting: Setting,
    enabled: MobileSettings[Setting],
  ) => updateSettings({ [setting]: enabled }), [updateSettings]);

  const contextValue = useMemo<SettingsContextValue>(() => ({
    ...settings,
    loading,
    error,
    updateSetting,
    updateSettings,
  }), [error, loading, settings, updateSetting, updateSettings]);

  return <SettingsContext.Provider value={contextValue}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error("useSettings deve ser usado dentro de SettingsProvider.");
  return settings;
}

export function useTheme() {
  const { darkMode } = useSettings();
  return {
    colors: darkMode ? darkColors : lightColors,
    darkMode,
  };
}
