import {
  parseDeparturesResponse,
  parseNetworksResponse,
  parseStatusResponse,
  type DeparturesResponse,
  type Network,
  type NetworkSlug,
  type StatusResponse,
} from "@/api/contracts";

const DEFAULT_API_URL = "https://metro-live-time.vercel.app";
const REQUEST_TIMEOUT_MS = 10_000;

export class ApiRequestError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export async function getNetworks(): Promise<Network[]> {
  const payload = await requestJson("/api/mobile/networks");
  return parseNetworksResponse(payload);
}

export async function getDepartures(
  network: NetworkSlug,
  stationCode: string,
): Promise<DeparturesResponse> {
  const payload = await requestJson(
    `/api/mobile/departures/${network}/${encodeURIComponent(stationCode)}`,
  );
  return parseDeparturesResponse(payload);
}

export async function getLineStatus(network: NetworkSlug): Promise<StatusResponse> {
  const payload = await requestJson(`/api/mobile/status/${network}`);
  return parseStatusResponse(payload);
}

export async function saveNotificationPreferences({
  deviceId,
  enabled,
  expoPushToken,
  subscriptions,
}: {
  deviceId: string;
  enabled: boolean;
  expoPushToken: string;
  subscriptions: string[];
}): Promise<void> {
  await requestJson("/api/mobile/notifications", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ deviceId, enabled, expoPushToken, subscriptions }),
  });
}

async function requestJson(path: string, options: RequestInit = {}): Promise<unknown> {
  const abortController = new AbortController();
  const timeout = setTimeout(() => abortController.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${apiBaseUrl()}${path}`, {
      ...options,
      headers: { accept: "application/json", ...options.headers },
      signal: abortController.signal,
    });
    const payload: unknown = await response.json();

    if (!response.ok) {
      throw new ApiRequestError(errorMessage(payload), response.status);
    }

    return payload;
  } catch (error) {
    if (error instanceof ApiRequestError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiRequestError("A ligação demorou demasiado tempo.");
    }
    throw new ApiRequestError("Não foi possível contactar o MetroLiveTime.");
  } finally {
    clearTimeout(timeout);
  }
}

function apiBaseUrl(): string {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim() || DEFAULT_API_URL;
  return configuredUrl.replace(/\/$/, "");
}

function errorMessage(payload: unknown): string {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return "O servidor não conseguiu concluir o pedido.";
  }

  const message = (payload as Record<string, unknown>).message;
  return typeof message === "string" && message.trim()
    ? message
    : "O servidor não conseguiu concluir o pedido.";
}
