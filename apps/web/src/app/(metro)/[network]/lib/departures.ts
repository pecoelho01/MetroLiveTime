import { normalizeText } from "@/app/lib/text";
import {
  destinationLineOptions,
  destinationLines,
  destinationNames,
} from "@/app/lib/metro/lisbon/data";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

const SERVICE_START_MINUTES = 6 * 60 + 30;
const SERVICE_END_MINUTES = 25 * 60 + 5;
const BETWEEN_STATIONS_SECONDS = 105;
const LISBON_TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Lisbon",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

type DataRecord = Record<string, unknown>;

export interface Departure {
  destination: string;
  destinationCode: string;
  directionDestinationCode: string;
  line: string;
  vehicleId: string;
  seconds: number | null;
  minutes: number | null;
  time: string | null;
  source: "live" | "estimated";
}

export interface DepartureGroup {
  line: string;
  destination: string;
  source: "live" | "estimated";
  trains: Departure[];
}

export function payloadRecords(payload: unknown): DataRecord[] {
  if (Array.isArray(payload)) return payload.filter(isDataRecord);
  if (!isDataRecord(payload)) return [];

  if (Array.isArray(payload.resposta)) return payload.resposta.filter(isDataRecord);
  if (Array.isArray(payload.response)) return payload.response.filter(isDataRecord);
  if (isDataRecord(payload.resposta)) return flattenRecords(payload.resposta);
  return [payload];
}

function isDataRecord(value: unknown): value is DataRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function flattenRecords(value: unknown, inherited: DataRecord = {}): DataRecord[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => flattenRecords(item, inherited));
  }
  if (!isDataRecord(value)) return [];

  const entries = Object.entries(value);
  const hasNestedCollections = entries.some(([, item]) => Array.isArray(item) || isDataRecord(item));
  if (!hasNestedCollections) return [{ ...inherited, ...value }];

  return entries.flatMap(([key, item]) => {
    const nextInherited = { ...inherited };
    if (!nextInherited.destino && key.length > 2) nextInherited.destino = key;
    return flattenRecords(item, nextInherited);
  });
}

function getField(item: DataRecord, names: string[]): unknown {
  return Object.entries(item).find(([key]) => names.includes(normalizeText(key)))?.[1];
}

function parseMinutes(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number") return value;
  const match = String(value).trim().match(/(\d+)/);
  if (!match) return null;
  const amount = Number(match[1]);
  return amount > 90 ? Math.ceil(amount / 60) : amount;
}

function parseArrivalSeconds(value: unknown): number | null {
  const seconds = Number(value);
  return Number.isFinite(seconds) ? Math.max(0, Math.round(seconds)) : null;
}

function formatApiTimestamp(value: unknown): string | null {
  const text = String(value ?? "");
  return /^\d{14}$/.test(text) ? `${text.slice(8, 10)}:${text.slice(10, 12)}` : null;
}

function destinationLabel(value: unknown, network: NetworkConfig): string {
  const key = String(value ?? "");
  const stationName = network.stations.find((station) => station.code === key)?.name;
  return (destinationNames as Record<string, string>)[key] || stationName || (key ? `Destino ${key}` : "Destino");
}

function resolveDestinationCode(value: unknown, network: NetworkConfig): string {
  const key = String(value ?? "").trim();
  if (!key) return "";
  if (network.stations.some((station) => station.code === key)) return key;

  const normalizedValues = [key, destinationLabel(key, network)].map(normalizeText);
  return network.stations.find((station) => normalizedValues.includes(normalizeText(station.name)))?.code || key;
}

function normalizeLine(value: unknown, network: NetworkConfig): string {
  const text = normalizeText(value);
  const lisbonLines: Record<string, string> = {
    am: "Amarela",
    amarela: "Amarela",
    yellow: "Amarela",
    az: "Azul",
    azul: "Azul",
    blue: "Azul",
    vd: "Verde",
    vr: "Verde",
    verde: "Verde",
    green: "Verde",
    vm: "Vermelha",
    vermelha: "Vermelha",
    red: "Vermelha",
  };

  if (lisbonLines[text]) return lisbonLines[text];
  if (["a", "b", "bx", "c", "d", "e", "f"].includes(text)) {
    return text === "bx" ? "Bx" : text.toUpperCase();
  }
  return Object.keys(network.lineClass).find((line) => normalizeText(line) === text) || "";
}

function lineFromDestination(value: unknown, station: Station, apiLine: unknown, network: NetworkConfig): string {
  const normalizedApiLine = normalizeLine(apiLine, network);
  if (normalizedApiLine) return normalizedApiLine;

  const key = String(value ?? "");
  const lineOptions = destinationLineOptions as unknown as Record<string, string[]>;
  const linesByDestination = destinationLines as Record<string, string>;
  const options = lineOptions[key]
    || (linesByDestination[key]
      ? [linesByDestination[key]]
      : []);

  return station.lines.find((line) => options.includes(line as never)) || options[0] || station.lines[0] || "";
}

export function directionSide(
  line: string,
  stationCode: string,
  destinationCode: string,
  network: NetworkConfig,
): "toward-start" | "toward-end" | "" {
  const route = network.lineRoutes[line] || [];
  const stationIndex = route.indexOf(stationCode);
  const destinationIndex = route.indexOf(destinationCode);
  const hasKnownDirection = (
    route.length > 0
    && stationIndex >= 0
    && destinationIndex >= 0
    && stationIndex !== destinationIndex
  );
  if (!hasKnownDirection) {
    return "";
  }

  return destinationIndex < stationIndex ? "toward-start" : "toward-end";
}

function canonicalDestination(
  line: string,
  stationCode: string,
  destinationCode: string,
  network: NetworkConfig,
): string {
  const route = network.lineRoutes[line] || [];
  const terminals = network.lineTerminals[line] || [];
  if (!route.length || terminals.includes(destinationCode)) {
    return destinationCode;
  }

  const side = directionSide(line, stationCode, destinationCode, network);
  if (!side) {
    return destinationCode;
  }

  const terminal = side === "toward-start" ? route[0] : route.at(-1);
  return terminal && terminals.includes(terminal) ? terminal : destinationCode;
}

function expandDeparture(
  item: DataRecord,
  station: Station,
  network: NetworkConfig,
): Departure[] {
  const rawDestination = getField(
    item,
    ["destino", "destination", "sentido", "direcao", "direccao"],
  );
  const line = lineFromDestination(
    rawDestination,
    station,
    getField(item, ["linha", "line"]),
    network,
  );
  const predictions = getArrivalPredictions(item);

  if (predictions.length > 0) {
    return predictions.flatMap((prediction) => {
      const destinationValue = prediction.destination || rawDestination;
      const destinationCode = resolveDestinationCode(destinationValue, network);
      const seconds = parseArrivalSeconds(prediction.arrival);
      if (seconds == null) return [];

      return [{
        destination: destinationLabel(destinationValue, network),
        destinationCode,
        directionDestinationCode: canonicalDestination(
          line,
          station.code,
          destinationCode,
          network,
        ),
        line,
        vehicleId: String(prediction.vehicleId ?? ""),
        seconds,
        minutes: null,
        time: formatApiTimestamp(getField(item, ["hora"])),
        source: "live" as const,
      }];
    });
  }

  const destinationCode = resolveDestinationCode(rawDestination, network);
  return [{
    destination: destinationLabel(rawDestination, network),
    destinationCode,
    directionDestinationCode: canonicalDestination(
      line,
      station.code,
      destinationCode,
      network,
    ),
    line,
    vehicleId: String(
      getField(item, ["comboio", "train", "vehicle", "vehicleid"]) ?? "",
    ),
    seconds: null,
    minutes: parseMinutes(getField(
      item,
      ["tempoespera", "tempo", "minutos", "minutes", "temporestante"],
    )),
    time: String(
      getField(
        item,
        ["hora", "horachegada", "previsao", "previsto", "arrival"],
      ) ?? "",
    ) || null,
    source: "live",
  }];
}

function getArrivalPredictions(item: DataRecord) {
  return [
    {
      arrival: getField(item, ["tempochegada1"]),
      vehicleId: getField(
        item,
        ["comboio", "train", "vehicle", "vehicleid"],
      ),
      destination: getField(item, ["destino1", "destination1"]),
    },
    {
      arrival: getField(item, ["tempochegada2"]),
      vehicleId: getField(
        item,
        ["comboio2", "train2", "vehicle2", "vehicleid2"],
      ),
      destination: getField(item, ["destino2", "destination2"]),
    },
    {
      arrival: getField(item, ["tempochegada3"]),
      vehicleId: getField(
        item,
        ["comboio3", "train3", "vehicle3", "vehicleid3"],
      ),
      destination: getField(item, ["destino3", "destination3"]),
    },
  ].filter((prediction) => prediction.arrival != null);
}

function isReachableDirection(
  line: string,
  stationCode: string,
  destinationCode: string,
  network: NetworkConfig,
): boolean {
  const route = network.lineRoutes[line] || [];
  const stationIndex = route.indexOf(stationCode);
  const destinationIndex = route.indexOf(destinationCode);
  const cannotDetermineDirection = (
    !line
    || !stationCode
    || !destinationCode
    || !route.length
    || stationIndex < 0
    || destinationIndex < 0
  );
  if (cannotDetermineDirection) {
    return true;
  }
  if (stationIndex === destinationIndex) {
    return false;
  }

  const originIndex = destinationIndex === 0 ? route.length - 1 : 0;
  if (destinationIndex > originIndex && stationIndex > destinationIndex) {
    return false;
  }
  if (destinationIndex < originIndex && stationIndex < destinationIndex) {
    return false;
  }

  return true;
}

export function expectedDepartureGroupCount(
  station: Station,
  network: NetworkConfig,
): number {
  const reachableDirections = station.lines.flatMap((line) => (
    (network.lineTerminals[line] || []).filter((destinationCode) => (
      isReachableDirection(line, station.code, destinationCode, network)
    ))
  ));

  return Math.max(reachableDirections.length, 1);
}

function minutesSinceServiceDay(date: Date): number {
  const timeParts = LISBON_TIME_FORMATTER.formatToParts(date);
  const hour = Number(timeParts.find((part) => part.type === "hour")?.value);
  const minute = Number(timeParts.find((part) => part.type === "minute")?.value);
  const second = Number(timeParts.find((part) => part.type === "second")?.value);

  if (![hour, minute, second].every(Number.isFinite)) {
    throw new Error("Não foi possível calcular a hora local de Lisboa.");
  }

  const minutes = hour * 60 + minute + second / 60;
  return minutes < 3 * 60 ? minutes + 24 * 60 : minutes;
}

function estimateArrivals(
  line: string,
  station: Station,
  destinationCode: string,
  network: NetworkConfig,
  now: Date,
): Departure[] {
  const route = network.lineRoutes[line] || [];
  const stationIndex = route.indexOf(station.code);
  const destinationIndex = route.indexOf(destinationCode);
  const cannotEstimate = (
    !isReachableDirection(line, station.code, destinationCode, network)
    || stationIndex < 0
    || destinationIndex < 0
  );
  if (cannotEstimate) {
    return [];
  }

  const originIndex = destinationIndex === 0 ? route.length - 1 : 0;
  const headwaySeconds = (network.lineHeadwayMinutes[line] || 9) * 60;
  const offsetSeconds = Math.abs(stationIndex - originIndex) * BETWEEN_STATIONS_SECONDS;
  const nowSeconds = Math.round(minutesSinceServiceDay(now) * 60);
  const arrivals: Departure[] = [];

  for (
    let departure = SERVICE_START_MINUTES * 60;
    departure <= SERVICE_END_MINUTES * 60 && arrivals.length < 3;
    departure += headwaySeconds
  ) {
    const seconds = departure + offsetSeconds - nowSeconds;
    if (seconds >= 0) {
      arrivals.push({
        destination: destinationLabel(destinationCode, network),
        destinationCode,
        directionDestinationCode: destinationCode,
        line,
        vehicleId: "",
        seconds,
        minutes: null,
        time: null,
        source: "estimated",
      });
    }
  }

  return arrivals;
}

function directionKey(departure: Departure, station: Station, network: NetworkConfig): string {
  const destinationCode = departure.directionDestinationCode || departure.destinationCode;
  const side = directionSide(departure.line, station.code, destinationCode, network);
  return side ? `${departure.line} ${side}` : `${departure.line} ${normalizeText(departure.destination)}`;
}

export function createDepartureGroups(
  payload: unknown,
  station: Station,
  network: NetworkConfig,
  now = new Date(),
): DepartureGroup[] {
  const groups = new Map<string, Departure[]>();
  const liveDepartures = payloadRecords(payload)
    .flatMap((record) => expandDeparture(record, station, network))
    .filter((departure) => isReachableDirection(
      departure.line,
      station.code,
      departure.directionDestinationCode || departure.destinationCode,
      network,
    ));

  for (const departure of liveDepartures) {
    const key = directionKey(departure, station, network);
    groups.set(key, [...(groups.get(key) || []), departure]);
  }

  for (const line of station.lines) {
    for (const destinationCode of network.lineTerminals[line] || []) {
      if (!isReachableDirection(line, station.code, destinationCode, network)) continue;
      const estimated = estimateArrivals(line, station, destinationCode, network, now);
      if (estimated.length === 0) continue;
      const key = directionKey(estimated[0], station, network);
      if (!groups.has(key)) groups.set(key, estimated);
    }
  }

  return [...groups.values()].map((departures) => {
    const sorted = departures
      .sort((left, right) => (left.seconds ?? left.minutes ?? 99_999) - (right.seconds ?? right.minutes ?? 99_999))
      .slice(0, 3);
    const destinations = [...new Set(sorted.map((departure) => departure.destination).filter(Boolean))];

    return {
      line: sorted[0]?.line || "",
      destination: destinations.join(" / ") || "Destino",
      source: sorted.some((departure) => departure.source === "live") ? "live" : "estimated",
      trains: sorted,
    };
  });
}

export function formatWait(departure: Departure): string {
  if (departure.seconds === 0 || departure.minutes === 0) return "Agora";
  if (departure.seconds != null) {
    const minutes = Math.floor(departure.seconds / 60);
    const seconds = departure.seconds % 60;
    return minutes === 0
      ? `${seconds}s`
      : `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  }
  if (departure.minutes != null) return `${departure.minutes}m`;
  return departure.time || "–";
}

export function waitColorClass(departure: Departure): string {
  const seconds = departure.seconds ?? (departure.minutes != null ? departure.minutes * 60 : null);
  if (seconds == null || seconds > 5 * 60) return "";
  return seconds >= 3 * 60 ? "soon" : "now";
}

export function liveMapTrainId(
  departure: Departure,
  station: Station,
  network: NetworkConfig,
): string {
  const destinationCode = departure.directionDestinationCode || departure.destinationCode;
  const side = directionSide(departure.line, station.code, destinationCode, network);
  if (!departure.line || !side || !destinationCode || !departure.vehicleId) return "";
  return `${departure.line}|${side}|${destinationCode}|${departure.vehicleId}`;
}
