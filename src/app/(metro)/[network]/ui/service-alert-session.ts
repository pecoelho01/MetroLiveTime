const SERVICE_ALERT_SESSION_KEY = "metro-live-time:service-alert-shown";

interface SessionStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function claimServiceAlertForSession(storage: SessionStorage): boolean {
  try {
    if (storage.getItem(SERVICE_ALERT_SESSION_KEY) !== null) return false;

    storage.setItem(SERVICE_ALERT_SESSION_KEY, "true");
    return true;
  } catch {
    // O aviso continua disponível quando o browser bloqueia o sessionStorage.
    return true;
  }
}
