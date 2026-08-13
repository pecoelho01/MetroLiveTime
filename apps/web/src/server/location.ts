import { decodeHtml, normalizeText } from "@/app/lib/text";
import { asRecord, createHttpError, fetchJson, requestText } from "@/server/http";

const NOMINATIM_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const APP_USER_AGENT = "MetroLiveTime/1.0 (https://github.com/pecoelhoo/MetroLiveTime)";
const GEOCODE_CACHE_MS = 24 * 60 * 60 * 1_000;
const STATION_EXIT_CACHE_MS = 7 * 24 * 60 * 60 * 1_000;
const MAX_CACHE_ENTRIES = 200;

interface CacheEntry {
  createdAt: number;
  value: unknown;
}

interface NominatimPlace {
  display_name?: string;
  lat?: string;
  lon?: string;
  type?: string;
  address?: Record<string, string>;
}

interface OverpassResponse {
  elements?: Array<{
    id: number;
    lat: number;
    lon: number;
    tags?: Record<string, string>;
  }>;
}

let lastGeocodeRequestAt = 0;
const geocodeCache = new Map<string, CacheEntry>();
const stationExitCache = new Map<string, CacheEntry>();

async function respectNominatimRateLimit() {
  const wait = Math.max(0, 1_000 - (Date.now() - lastGeocodeRequestAt));
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  lastGeocodeRequestAt = Date.now();
}

function cachedValue<T>(cache: Map<string, CacheEntry>, key: string, lifetime: number): T | undefined {
  const entry = cache.get(key);
  return entry && Date.now() - entry.createdAt < lifetime ? entry.value as T : undefined;
}

function storeValue(cache: Map<string, CacheEntry>, key: string, value: unknown) {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = cache.keys().next().value as string | undefined;
    if (firstKey) cache.delete(firstKey);
  }
  cache.set(key, { createdAt: Date.now(), value });
}

export async function getStationExits(
  name: string | null,
  code: string | null,
  latitude: string | null,
  longitude: string | null,
) {
  const stationName = String(name || "").trim().slice(0, 80);
  const stationCode = String(code || "").trim().toLowerCase();
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!stationName || !/^[a-z]{2}$/.test(stationCode) || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw createHttpError("Estação ou coordenadas inválidas.", 400);
  }

  const cacheKey = `${stationCode}:${lat.toFixed(4)}:${lon.toFixed(4)}`;
  const cached = cachedValue<unknown[]>(stationExitCache, cacheKey, STATION_EXIT_CACHE_MS);
  if (cached) return cached;

  const catalogExits = await getCatalogStationExits(stationCode);
  const exits = catalogExits.length > 0
    ? catalogExits
    : await getOpenStreetMapExits(stationName, lat, lon);
  storeValue(stationExitCache, cacheKey, exits);
  return exits;
}

async function getCatalogStationExits(stationCode: string) {
  try {
    const page = await requestText(`https://perturbacoes.pt/stations/pt-ml-${stationCode}`, {
      headers: { accept: "text/html", "user-agent": APP_USER_AGENT },
    });
    if (!page.ok) return [];
    const exitLists = [...page.text.matchAll(/<ul class="exit-list">([\s\S]*?)<\/ul>/gi)];
    return exitLists.flatMap((list) => {
      return [...list[1].matchAll(
        /<li class="([^"]*)">[\s\S]*?query=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)"[^>]*>([\s\S]*?)<\/a>/gi,
      )].map((match, index) => ({
        id: `${stationCode}-${index}-${match[2]}-${match[3]}`,
        latitude: Number(match[2]),
        longitude: Number(match[3]),
        label: decodeHtml(match[4]),
        ref: "",
        wheelchair: /\blift\b/i.test(match[1]) ? "yes" : "",
        elevator: /\blift\b/i.test(match[1]),
        source: "station-signage",
      }));
    }).filter((item) => item.label && Number.isFinite(item.latitude) && Number.isFinite(item.longitude));
  } catch {
    return [];
  }
}

async function getOpenStreetMapExits(stationName: string, latitude: number, longitude: number) {
  const query = `[out:json];node(around:500,${latitude},${longitude})[railway=subway_entrance];out body;`;
  const response = await fetchJson<OverpassResponse>(`${OVERPASS_URL}?data=${encodeURIComponent(query)}`, {
    headers: { accept: "application/json", "user-agent": APP_USER_AGENT },
  });
  const stationKey = normalizeText(stationName);

  return (response.elements || [])
    .filter((item) => normalizeText(item.tags?.name) === stationKey)
    .map((item) => ({
      id: item.id,
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      ref: item.tags?.ref || "",
      wheelchair: item.tags?.wheelchair || "",
      elevator: item.tags?.highway === "elevator",
      label: "",
      source: "openstreetmap",
    }))
    .filter((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude));
}

export async function getExitAddress(latitude: string | null, longitude: string | null) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw createHttpError("Coordenadas inválidas.", 400);

  const cacheKey = `reverse:${lat.toFixed(6)}:${lon.toFixed(6)}`;
  const cached = cachedValue<Record<string, string>>(geocodeCache, cacheKey, GEOCODE_CACHE_MS);
  if (cached) return cached;

  await respectNominatimRateLimit();
  const url = new URL(NOMINATIM_REVERSE_URL);
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lon));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", "pt");
  url.searchParams.set("zoom", "18");

  const result = await fetchJson<NominatimPlace>(url, {
    headers: { accept: "application/json", "user-agent": APP_USER_AGENT },
  });
  const address = asRecord(result.address) || {};
  const value = {
    road: String(address.road || address.pedestrian || address.square || address.footway || ""),
    displayName: String(result.display_name || ""),
  };
  storeValue(geocodeCache, cacheKey, value);
  return value;
}
