const { createHttpError, fetchJson, requestText } = require("./http-client");
const { decodeHtml } = require("./text");
const { resolveWaitingDestinations, waitingPayloadForStation } = require("./waiting-resolver");

const METRO_API_BASE = "https://api.metrolisboa.pt:8243/estadoServicoML/1.0.1";
const METRO_TOKEN_URL = "https://api.metrolisboa.pt:8243/token";
const LINE_STATUS_URL = "https://app.metrolisboa.pt/status/getLinhas.php";
const ELEVATOR_STATUS_URL = "https://www.metrolisboa.pt/wp-admin/admin-ajax.php";
const TOKEN_EXPIRY_MARGIN_MS = 30_000;
const WAITING_SNAPSHOT_CACHE_MS = 5_000;
const STATUS_CACHE_MS = 15_000;
const ELEVATOR_CACHE_MS = 60_000;

let cachedToken = null;
let cachedWaitingSnapshot = null;
let waitingSnapshotPromise = null;
let cachedStatus = null;
let statusPromise = null;
let cachedElevatorStatus = null;
let elevatorStatusPromise = null;

function hasClientCredentials() {
  return Boolean(process.env.METRO_CONSUMER_KEY && process.env.METRO_CONSUMER_SECRET);
}

async function getMetroToken() {
  if (process.env.METRO_API_TOKEN) return process.env.METRO_API_TOKEN;
  if (!hasClientCredentials()) throw missingCredentialsError();

  if (cachedToken && Date.now() < cachedToken.expiresAt - TOKEN_EXPIRY_MARGIN_MS) {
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
    throw createHttpError("A API do Metro não devolveu access_token.", 502, data);
  }

  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in || 3600) * 1000,
  };
  return cachedToken.value;
}

async function metroHeaders() {
  return {
    accept: "application/json",
    authorization: `Bearer ${await getMetroToken()}`,
  };
}

async function getStatus() {
  if (cachedStatus && Date.now() < cachedStatus.expiresAt) return cachedStatus.value;
  if (statusPromise) return statusPromise;

  statusPromise = fetchJson(LINE_STATUS_URL, { headers: { accept: "application/json" } })
    .then((value) => {
      cachedStatus = { value, expiresAt: Date.now() + STATUS_CACHE_MS };
      return value;
    })
    .finally(() => {
      statusPromise = null;
    });
  return statusPromise;
}

async function getWaiting(station) {
  const path = station === "all"
    ? "tempoEspera/Estacao/todos"
    : `tempoEspera/Estacao/${station}`;

  return fetchJson(`${METRO_API_BASE}/${path}`, { headers: await metroHeaders() });
}

async function getWaitingSnapshot() {
  if (cachedWaitingSnapshot && Date.now() < cachedWaitingSnapshot.expiresAt) {
    return cachedWaitingSnapshot.value;
  }
  if (waitingSnapshotPromise) return waitingSnapshotPromise;

  waitingSnapshotPromise = getWaiting("all")
    .then(resolveWaitingDestinations)
    .then((value) => {
      cachedWaitingSnapshot = { value, expiresAt: Date.now() + WAITING_SNAPSHOT_CACHE_MS };
      return value;
    })
    .finally(() => {
      waitingSnapshotPromise = null;
    });

  return waitingSnapshotPromise;
}

async function getResolvedWaiting(station) {
  const stationCode = String(station || "").toUpperCase();
  if (stationCode === "ALL") return getWaitingSnapshot();

  try {
    const snapshot = await getWaitingSnapshot();
    const stationPayload = waitingPayloadForStation(snapshot, stationCode);
    if (stationPayload) return stationPayload;
  } catch {
    // A consulta por estação continua disponível como fallback se o snapshot global falhar.
  }

  return getWaiting(stationCode);
}

function parseElevatorStatus(html) {
  const stationPattern = /<div class="accordionElev__title"><div[^>]*>([^<]+)<\/div>/g;
  const stationMarkers = [...html.matchAll(stationPattern)];
  const equipmentByStation = new Map();

  stationMarkers.forEach((marker, index) => {
    const stationName = decodeHtml(marker[1]);
    const nextStation = stationMarkers[index + 1]?.index ?? html.length;
    const tableEnd = html.indexOf("</tbody>", marker.index);
    const blockEnd = tableEnd >= 0 && tableEnd < nextStation
      ? tableEnd + "</tbody>".length
      : nextStation;
    const stationBlock = html.slice(marker.index, blockEnd);
    const equipment = [...stationBlock.matchAll(
      /<tr[^>]*>\s*<td>[\s\S]*?<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>/g,
    )].map((row) => {
      const number = decodeHtml(row[1]);
      const location = decodeHtml(row[2]);
      const label = decodeHtml(row[3]);
      return { number, location, label, operational: /^operacional$/i.test(label) };
    });

    if (!equipment.length) return;

    const uniqueEquipment = equipmentByStation.get(stationName) || [];
    equipment.forEach((item) => {
      const isDuplicate = uniqueEquipment.some((existing) => (
        existing.number === item.number && existing.location === item.location
      ));
      if (!isDuplicate) uniqueEquipment.push(item);
    });
    equipmentByStation.set(stationName, uniqueEquipment);
  });

  return {
    updatedAt: new Date().toISOString(),
    source: "Metropolitano de Lisboa",
    stations: [...equipmentByStation.entries()].map(([name, equipment]) => {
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
  if (cachedElevatorStatus && Date.now() < cachedElevatorStatus.expiresAt) {
    return cachedElevatorStatus.value;
  }
  if (elevatorStatusPromise) return elevatorStatusPromise;

  elevatorStatusPromise = fetchElevatorStatus().finally(() => {
    elevatorStatusPromise = null;
  });
  return elevatorStatusPromise;
}

async function fetchElevatorStatus() {
  const response = await requestText(ELEVATOR_STATUS_URL, {
    method: "POST",
    headers: {
      accept: "text/html",
      "content-type": "application/x-www-form-urlencoded",
      "user-agent": "MetroLiveTime/1.0",
    },
    body: "action=estado_linha_ajax_2022_nova_action",
  });

  if (!response.ok) {
    throw createHttpError(`Estado dos elevadores indisponível: HTTP ${response.status}`, response.status);
  }

  const result = parseElevatorStatus(response.text);
  if (!result.stations.length) {
    throw createHttpError("O Metro não devolveu o estado dos elevadores.", 502);
  }
  cachedElevatorStatus = { value: result, expiresAt: Date.now() + ELEVATOR_CACHE_MS };
  return result;
}

function missingCredentialsError() {
  return createHttpError(
    "Define METRO_CONSUMER_KEY e METRO_CONSUMER_SECRET, ou METRO_API_TOKEN, para consultar os tempos reais.",
    503,
    { error: "missing_credentials" },
  );
}

module.exports = {
  getElevatorStatus,
  getStatus,
  getWaiting,
  getResolvedWaiting,
  parseElevatorStatus,
};
