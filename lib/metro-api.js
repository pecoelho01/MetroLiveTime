const http = require("node:http");
const https = require("node:https");

const METRO_API_BASE = "https://api.metrolisboa.pt:8243/estadoServicoML/1.0.1";
const METRO_TOKEN_URL = "https://api.metrolisboa.pt:8243/token";
const LINE_STATUS_URL = "https://app.metrolisboa.pt/status/getLinhas.php";
const ELEVATOR_STATUS_URL = "https://www.metrolisboa.pt/wp-admin/admin-ajax.php";
const TOKEN_SKEW_MS = 30_000;

let cachedToken = null;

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
  getIntervals,
  getStatus,
  getWaiting,
  handleError,
  sendJson,
};
