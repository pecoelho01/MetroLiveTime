import { decodeHtml } from "@/lib/text";
import { asRecord, createHttpError, fetchJson, requestText } from "@/server/http";
import { resolveWaitingDestinations, waitingPayloadForStation } from "@/server/waiting";

const METRO_API_BASE = "https://api.metrolisboa.pt:8243/estadoServicoML/1.0.1";
const METRO_TOKEN_URL = "https://api.metrolisboa.pt:8243/token";
const LINE_STATUS_URL = "https://app.metrolisboa.pt/status/getLinhas.php";
const ELEVATOR_STATUS_URL = "https://www.metrolisboa.pt/wp-admin/admin-ajax.php";
const TOKEN_EXPIRY_MARGIN_MS = 30_000;
const WAITING_SNAPSHOT_CACHE_MS = 5_000;
const STATUS_CACHE_MS = 15_000;
const ELEVATOR_CACHE_MS = 60_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

interface MetroToken {
  access_token?: string;
  expires_in?: number;
}

interface ElevatorEquipment {
  number: string;
  location: string;
  label: string;
  operational: boolean;
}

export interface ElevatorStatus {
  updatedAt: string;
  source: string;
  stations: Array<{
    name: string;
    total: number;
    operational: number;
    outOfService: number;
    status: "operational" | "disrupted";
    equipment: ElevatorEquipment[];
  }>;
}

let cachedToken: CacheEntry<string> | null = null;
let cachedWaitingSnapshot: CacheEntry<unknown> | null = null;
let waitingSnapshotPromise: Promise<unknown> | null = null;
let cachedStatus: CacheEntry<unknown> | null = null;
let statusPromise: Promise<unknown> | null = null;
let cachedElevatorStatus: CacheEntry<ElevatorStatus> | null = null;
let elevatorStatusPromise: Promise<ElevatorStatus> | null = null;

function hasClientCredentials(): boolean {
  return Boolean(process.env.METRO_CONSUMER_KEY && process.env.METRO_CONSUMER_SECRET);
}

async function getMetroToken(): Promise<string> {
  if (process.env.METRO_API_TOKEN) return process.env.METRO_API_TOKEN;
  if (!hasClientCredentials()) throw missingCredentialsError();
  if (cachedToken && Date.now() < cachedToken.expiresAt - TOKEN_EXPIRY_MARGIN_MS) return cachedToken.value;

  const credentials = Buffer
    .from(`${process.env.METRO_CONSUMER_KEY}:${process.env.METRO_CONSUMER_SECRET}`)
    .toString("base64");
  const data = await fetchJson<MetroToken>(METRO_TOKEN_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      authorization: `Basic ${credentials}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!data.access_token) throw createHttpError("A API do Metro não devolveu access_token.", 502, data);

  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in || 3_600) * 1_000,
  };
  return cachedToken.value;
}

async function metroHeaders(): Promise<Record<string, string>> {
  return { accept: "application/json", authorization: `Bearer ${await getMetroToken()}` };
}

export async function getStatus(): Promise<unknown> {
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

export async function getWaiting(station: string): Promise<unknown> {
  const path = station.toLowerCase() === "all"
    ? "tempoEspera/Estacao/todos"
    : `tempoEspera/Estacao/${station}`;
  return fetchJson(`${METRO_API_BASE}/${path}`, { headers: await metroHeaders() });
}

async function getWaitingSnapshot(): Promise<unknown> {
  if (cachedWaitingSnapshot && Date.now() < cachedWaitingSnapshot.expiresAt) return cachedWaitingSnapshot.value;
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

export async function getResolvedWaiting(station: string): Promise<unknown> {
  const stationCode = station.toUpperCase();
  if (stationCode === "ALL") return getWaitingSnapshot();

  try {
    const snapshot = await getWaitingSnapshot();
    const stationPayload = waitingPayloadForStation(snapshot, stationCode);
    if (stationPayload) return stationPayload;
  } catch {
    // A consulta isolada continua disponível se o snapshot global falhar.
  }
  return getWaiting(stationCode);
}

export function parseElevatorStatus(html: string): ElevatorStatus {
  const stationPattern = /<div class="accordionElev__title"><div[^>]*>([^<]+)<\/div>/g;
  const stationMarkers = [...html.matchAll(stationPattern)];
  const equipmentByStation = new Map<string, ElevatorEquipment[]>();

  stationMarkers.forEach((marker, index) => {
    const stationName = decodeHtml(marker[1]);
    const markerIndex = marker.index || 0;
    const nextStation = stationMarkers[index + 1]?.index ?? html.length;
    const tableEnd = html.indexOf("</tbody>", markerIndex);
    const blockEnd = tableEnd >= 0 && tableEnd < nextStation ? tableEnd + 8 : nextStation;
    const stationBlock = html.slice(markerIndex, blockEnd);
    const equipment = [...stationBlock.matchAll(
      /<tr[^>]*>\s*<td>[\s\S]*?<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>/g,
    )].map((row) => {
      const number = textFromHtml(row[1]);
      const location = textFromHtml(row[2]);
      const label = textFromHtml(row[3]);
      return { number, location, label, operational: /^operacional$/i.test(label) };
    });
    if (equipment.length === 0) return;

    const unique = equipmentByStation.get(stationName) || [];
    for (const item of equipment) {
      if (!unique.some((existing) => existing.number === item.number && existing.location === item.location)) {
        unique.push(item);
      }
    }
    equipmentByStation.set(stationName, unique);
  });

  return {
    updatedAt: new Date().toISOString(),
    source: "Metropolitano de Lisboa",
    stations: [...equipmentByStation].map(([name, equipment]) => {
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

export async function getElevatorStatus(): Promise<ElevatorStatus> {
  if (cachedElevatorStatus && Date.now() < cachedElevatorStatus.expiresAt) return cachedElevatorStatus.value;
  if (elevatorStatusPromise) return elevatorStatusPromise;

  elevatorStatusPromise = (async () => {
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
      throw createHttpError(
        `Estado dos elevadores indisponível: HTTP ${response.status}`,
        response.status,
      );
    }
    const result = parseElevatorStatus(response.text);
    if (result.stations.length === 0) throw createHttpError("O Metro não devolveu o estado dos elevadores.", 502);
    cachedElevatorStatus = { value: result, expiresAt: Date.now() + ELEVATOR_CACHE_MS };
    return result;
  })().finally(() => {
    elevatorStatusPromise = null;
  });

  return elevatorStatusPromise;
}

function textFromHtml(value: unknown): string {
  return decodeHtml(
    String(value ?? "")
      .replace(/<br\s*\/?>/gi, " / ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function missingCredentialsError() {
  return createHttpError(
    "Define as credenciais do Metro para consultar os tempos reais.",
    503,
    { error: "missing_credentials" },
  );
}

export function isWaitingPayload(value: unknown): value is { resposta: unknown[] } {
  const record = asRecord(value);
  return Array.isArray(record?.resposta);
}
