import { normalizeText } from "@/lib/text";
import { destinationLines } from "@/networks/lisbon/data";
import type { NetworkConfig } from "@/networks/types";

type DataRecord = Record<string, unknown>;

export interface LiveTrain {
  id: string;
  vehicleId: string;
  line: string;
  stationCode: string;
  destination: string;
  seconds: number;
}

function recordsFromPayload(payload: unknown): DataRecord[] {
  if (Array.isArray(payload)) return payload.filter(isRecord);
  if (!isRecord(payload)) return [];
  if (Array.isArray(payload.resposta)) return payload.resposta.filter(isRecord);
  if (Array.isArray(payload.response)) return payload.response.filter(isRecord);
  return [];
}

function isRecord(value: unknown): value is DataRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function field(record: DataRecord, names: string[]): unknown {
  return Object.entries(record).find(([key]) => names.includes(normalizeText(key)))?.[1];
}

function normalizeLine(value: unknown): string {
  const text = normalizeText(value);
  const aliases: Record<string, string> = {
    am: "Amarela",
    amarela: "Amarela",
    az: "Azul",
    azul: "Azul",
    vd: "Verde",
    vr: "Verde",
    verde: "Verde",
    vm: "Vermelha",
    vermelha: "Vermelha",
  };
  return aliases[text] || "";
}

export function liveTrainsFromPayload(payload: unknown, network: NetworkConfig): LiveTrain[] {
  const trains = new Map<string, LiveTrain>();

  for (const record of recordsFromPayload(payload)) {
    const stationCode = String(field(record, ["stop_id", "stopid", "estacao", "station"]) ?? "").toUpperCase();
    const station = network.stations.find((candidate) => candidate.code === stationCode);
    const vehicleId = String(field(record, ["comboio", "train", "vehicle", "vehicleid"]) ?? "").trim();
    const destinationCode = String(field(record, ["destino", "destination", "sentido"]) ?? "");
    const inferredLine = destinationLines[destinationCode as unknown as keyof typeof destinationLines];
    const line = normalizeLine(field(record, ["linha", "line"])) || inferredLine || station?.lines[0] || "";
    const seconds = Number(field(record, ["tempochegada1", "tempo", "seconds"]));
    if (!station || !vehicleId || !line || !Number.isFinite(seconds)) continue;

    const destination = network.stations.find((candidate) => candidate.code === destinationCode)?.name || destinationCode;
    const id = `${line}|${vehicleId}`;
    const train = { id, vehicleId, line, stationCode, destination, seconds: Math.max(0, seconds) };
    const current = trains.get(id);
    if (!current || train.seconds < current.seconds) trains.set(id, train);
  }

  return [...trains.values()];
}
