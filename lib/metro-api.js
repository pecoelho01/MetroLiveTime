const http = require("node:http");
const https = require("node:https");

const METRO_API_BASE = "https://api.metrolisboa.pt:8243/estadoServicoML/1.0.1";
const METRO_TOKEN_URL = "https://api.metrolisboa.pt:8243/token";
const LINE_STATUS_URL = "https://app.metrolisboa.pt/status/getLinhas.php";
const ELEVATOR_STATUS_URL = "https://www.metrolisboa.pt/wp-admin/admin-ajax.php";
const NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search";
const NOMINATIM_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const TOKEN_SKEW_MS = 30_000;
const GEOCODE_CACHE_MS = 24 * 60 * 60 * 1000;
const STATION_EXIT_CACHE_MS = 7 * 24 * 60 * 60 * 1000;

let cachedToken = null;
let lastGeocodeRequestAt = 0;
const geocodeCache = new Map();
const stationExitCache = new Map();

function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(JSON.stringify(body));
}

function hasClientCredentials() {
  return Boolean(process.env.METRO_CONSUMER_KEY && process.env.METRO_CONSUMER_SECRET);
}

function requestText(url, options = {}) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const transport = target.protocol === "https:" ? https : http;
    const body = options.body || null;
    const request = transport.request(
      target,
      {
        method: options.method || "GET",
        headers: {
          ...(options.headers || {}),
          ...(body ? { "content-length": Buffer.byteLength(body) } : {}),
        },
        rejectUnauthorized: target.hostname !== "api.metrolisboa.pt",
      },
      (response) => {
        let text = "";

        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          text += chunk;
        });
        response.on("end", () => {
          resolve({
            status: response.statusCode || 0,
            ok: response.statusCode >= 200 && response.statusCode < 300,
            text,
          });
        });
      },
    );

    request.on("error", reject);
    if (body) request.write(body);
    request.end();
  });
}

async function fetchJson(url, options = {}) {
  const response = await requestText(url, options);
  let payload = null;

  try {
    payload = response.text ? JSON.parse(response.text) : null;
  } catch {
    payload = { raw: response.text };
  }

  if (!response.ok) {
    const message = payload?.description || payload?.message || `HTTP ${response.status}`;
    throw Object.assign(new Error(message), { status: response.status, payload });
  }

  return payload;
}

async function getMetroToken() {
  if (process.env.METRO_API_TOKEN) {
    return process.env.METRO_API_TOKEN;
  }

  if (!hasClientCredentials()) {
    return null;
  }

  if (cachedToken && Date.now() < cachedToken.expiresAt - TOKEN_SKEW_MS) {
    return cachedToken.value;
  }

  const credentials = Buffer
    .from(`${process.env.METRO_CONSUMER_KEY}:${process.env.METRO_CONSUMER_SECRET}`)
    .toString("base64");

  const data = await fetchJson(METRO_TOKEN_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      authorization: `Basic ${credentials}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!data?.access_token) {
    throw Object.assign(new Error("A API do Metro não devolveu access_token."), { status: 502, payload: data });
  }

  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in || 3600) * 1000,
  };

  return cachedToken.value;
}

async function metroHeaders() {
  const token = await getMetroToken();

  if (!token) return null;

  return {
    accept: "application/json",
    authorization: `Bearer ${token}`,
  };
}

async function getStatus() {
  return fetchJson(LINE_STATUS_URL, { headers: { accept: "application/json" } });
}

function decodeHtml(value) {
  return String(value || "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;| /g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, " ")
    .replace(/linhação/gi, "ligação")
    .trim();
}

function parseElevatorStatus(html) {
  const stationPattern = /<div class="accordionElev__title"><div[^>]*>([^<]+)<\/div>/g;
  const markers = [...html.matchAll(stationPattern)];
  const stations = new Map();

  markers.forEach((marker, index) => {
    const name = decodeHtml(marker[1]);
    const blockEnd = markers[index + 1]?.index ?? html.length;
    const block = html.slice(marker.index, blockEnd);
    const equipment = [...block.matchAll(
      /<tr[^>]*>\s*<td>[\s\S]*?<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>/g,
    )].map((row) => {
      const number = decodeHtml(row[1]);
      const location = decodeHtml(row[2]);
      const label = decodeHtml(row[3]);
      const operational = /^operacional$/i.test(label);

      return { number, location, label, operational };
    });

    if (!equipment.length) return;

    const current = stations.get(name) || [];
    equipment.forEach((item) => {
      const duplicate = current.some((existing) => (
        existing.number === item.number && existing.location === item.location
      ));
      if (!duplicate) current.push(item);
    });
    stations.set(name, current);
  });

  return {
    updatedAt: new Date().toISOString(),
    source: "Metropolitano de Lisboa",
    stations: [...stations.entries()].map(([name, equipment]) => {
      const operational = equipment.filter((item) => item.operational).length;
      const outOfService = equipment.length - operational;

      return {
        name,
        total: equipment.length,
        operational,
        outOfService,
        status: outOfService === 0 ? "operational" : "disrupted",
        equipment,
      };
    }),
  };
}

async function getElevatorStatus() {
  const body = "action=estado_linha_ajax_2022_nova_action";
  const response = await requestText(ELEVATOR_STATUS_URL, {
    method: "POST",
    headers: {
      accept: "text/html",
      "content-type": "application/x-www-form-urlencoded",
      "user-agent": "MetroLiveTime/1.0",
    },
    body,
  });

  if (!response.ok) {
    throw Object.assign(new Error(`Estado dos elevadores indisponível: HTTP ${response.status}`), {
      status: response.status,
    });
  }

  const result = parseElevatorStatus(response.text);
  if (!result.stations.length) {
    throw Object.assign(new Error("O Metro não devolveu o estado dos elevadores."), { status: 502 });
  }

  return result;
}

async function getDestinations() {
  const headers = await metroHeaders();
  if (!headers) return missingCredentials();
  return fetchJson(`${METRO_API_BASE}/infoDestinos/todos`, { headers });
}

async function getWaiting(station) {
  const headers = await metroHeaders();
  if (!headers) return missingCredentials();

  const path = station === "all"
    ? "tempoEspera/Estacao/todos"
    : `tempoEspera/Estacao/${station}`;

  return fetchJson(`${METRO_API_BASE}/${path}`, { headers });
}

async function getIntervals(line, dayType) {
  const headers = await metroHeaders();
  if (!headers) return missingCredentials();
  return fetchJson(`${METRO_API_BASE}/infoIntervalos/${line}/${dayType}`, { headers });
}

async function getGeocode(query, network = "lisbon") {
  const normalizedQuery = String(query || "").trim().slice(0, 180);
  if (normalizedQuery.length < 3) {
    throw Object.assign(new Error("Indica um destino com pelo menos 3 caracteres."), { status: 400 });
  }

  const networkBounds = {
    lisbon: "-9.60,39.05,-8.65,38.35",
    porto: "-8.80,41.35,-8.45,40.95",
  };
  const cacheKey = `${network}:${normalizedQuery.toLowerCase()}`;
  const cached = geocodeCache.get(cacheKey);
  if (cached && Date.now() - cached.createdAt < GEOCODE_CACHE_MS) return cached.value;

  const waitMs = Math.max(0, 1000 - (Date.now() - lastGeocodeRequestAt));
  if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs));
  lastGeocodeRequestAt = Date.now();

  const url = new URL(NOMINATIM_SEARCH_URL);
  url.searchParams.set("q", normalizedQuery);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");
  url.searchParams.set("countrycodes", "pt");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", "pt");
  url.searchParams.set("viewbox", networkBounds[network] || networkBounds.lisbon);
  url.searchParams.set("bounded", "1");

  const results = await fetchJson(url, {
    headers: {
      accept: "application/json",
      "user-agent": "MetroLiveTime/0.1 (https://github.com/pecoelhoo/MetroLiveTime)",
    },
  });
  const value = Array.isArray(results)
    ? results.map((item) => ({
      name: item.display_name,
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      type: item.type,
    })).filter((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude))
    : [];

  if (geocodeCache.size >= 200) {
    geocodeCache.delete(geocodeCache.keys().next().value);
  }
  geocodeCache.set(cacheKey, { createdAt: Date.now(), value });
  return value;
}

async function getStationExits(name, code, latitude, longitude) {
  const stationName = String(name || "").trim().slice(0, 80);
  const stationCode = String(code || "").trim().toLowerCase();
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!stationName || !/^[a-z]{2}$/.test(stationCode) || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw Object.assign(new Error("Estação ou coordenadas inválidas."), { status: 400 });
  }

  const cacheKey = `${stationCode}:${lat.toFixed(4)}:${lon.toFixed(4)}`;
  const cached = stationExitCache.get(cacheKey);
  if (cached && Date.now() - cached.createdAt < STATION_EXIT_CACHE_MS) return cached.value;

  try {
    const page = await requestText(`https://perturbacoes.pt/stations/pt-ml-${stationCode}`, {
      headers: {
        accept: "text/html",
        "user-agent": "MetroLiveTime/0.1 (https://github.com/pecoelhoo/MetroLiveTime)",
      },
    });
    if (page.ok) {
      const exitLists = [...page.text.matchAll(/<ul class="exit-list">([\s\S]*?)<\/ul>/gi)];
      const catalogExits = exitLists.flatMap((list) => {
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
      }).filter((item) => (
        item.label && Number.isFinite(item.latitude) && Number.isFinite(item.longitude)
      ));

      if (catalogExits.length) {
        stationExitCache.set(cacheKey, { createdAt: Date.now(), value: catalogExits });
        return catalogExits;
      }
    }
  } catch {
    // Continua para os dados geográficos abertos quando o catálogo não responde.
  }

  const query = `[out:json];node(around:500,${lat},${lon})[railway=subway_entrance];out body;`;
  const response = await fetchJson(`${OVERPASS_URL}?data=${encodeURIComponent(query)}`, {
    headers: {
      accept: "application/json",
      "user-agent": "MetroLiveTime/0.1 (https://github.com/pecoelhoo/MetroLiveTime)",
    },
  });
  const stationKey = stationName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const value = (response?.elements || [])
    .filter((item) => {
      const itemName = String(item.tags?.name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      return itemName === stationKey;
    })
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

  if (stationExitCache.size >= 200) {
    stationExitCache.delete(stationExitCache.keys().next().value);
  }
  stationExitCache.set(cacheKey, { createdAt: Date.now(), value });
  return value;
}

async function getExitAddress(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw Object.assign(new Error("Coordenadas inválidas."), { status: 400 });
  }

  const cacheKey = `reverse:${lat.toFixed(6)}:${lon.toFixed(6)}`;
  const cached = geocodeCache.get(cacheKey);
  if (cached && Date.now() - cached.createdAt < GEOCODE_CACHE_MS) return cached.value;

  const waitMs = Math.max(0, 1000 - (Date.now() - lastGeocodeRequestAt));
  if (waitMs) await new Promise((resolve) => setTimeout(resolve, waitMs));
  lastGeocodeRequestAt = Date.now();

  const url = new URL(NOMINATIM_REVERSE_URL);
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lon));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", "pt");
  url.searchParams.set("zoom", "18");

  const result = await fetchJson(url, {
    headers: {
      accept: "application/json",
      "user-agent": "MetroLiveTime/0.1 (https://github.com/pecoelhoo/MetroLiveTime)",
    },
  });
  const address = result?.address || {};
  const value = {
    road: address.road || address.pedestrian || address.square || address.footway || "",
    displayName: result?.display_name || "",
  };

  if (geocodeCache.size >= 200) {
    geocodeCache.delete(geocodeCache.keys().next().value);
  }
  geocodeCache.set(cacheKey, { createdAt: Date.now(), value });
  return value;
}

function missingCredentials() {
  throw Object.assign(
    new Error("Define METRO_CONSUMER_KEY e METRO_CONSUMER_SECRET, ou METRO_API_TOKEN, para consultar os tempos reais."),
    { status: 503, payload: { error: "missing_credentials" } },
  );
}

async function handleError(res, error) {
  sendJson(res, error.status || 500, {
    error: "request_failed",
    message: error.message,
    details: error.payload || null,
  });
}

module.exports = {
  getDestinations,
  getElevatorStatus,
  getExitAddress,
  getGeocode,
  getIntervals,
  getStatus,
  getStationExits,
  getWaiting,
  handleError,
  sendJson,
};
