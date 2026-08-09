export type NetworkSlug = "lisboa" | "porto";
export type DataMode = "live" | "estimated";

export interface Station {
  code: string;
  name: string;
  lines: string[];
}

export interface Network {
  id: "lisbon" | "porto";
  slug: NetworkSlug;
  label: string;
  shortLabel: string;
  dataMode: DataMode;
  statusLines: string[];
  stations: Station[];
}

export interface DepartureTrain {
  wait: string;
  seconds: number | null;
  minutes: number | null;
  time: string | null;
  source: DataMode;
}

export interface DepartureGroup {
  line: string;
  destination: string;
  source: DataMode;
  trains: DepartureTrain[];
}

export interface DeparturesResponse {
  network: NetworkSlug;
  station: Station;
  source: DataMode;
  warning: "live_unavailable" | null;
  generatedAt: string;
  groups: DepartureGroup[];
}

export type LineState = "operational" | "delayed" | "interrupted" | "unknown";

export interface LineStatus {
  line: string;
  state: LineState;
  label: string;
  reason: string;
}

export interface StatusResponse {
  network: NetworkSlug;
  availability: "live" | "unavailable";
  generatedAt: string;
  lines: LineStatus[];
}

type UnknownRecord = Record<string, unknown>;

export function parseNetworksResponse(payload: unknown): Network[] {
  const response = asRecord(payload);
  if (!response || !Array.isArray(response.networks)) {
    throw new Error("A resposta das redes tem um formato inválido.");
  }

  return response.networks.map(parseNetwork);
}

export function parseDeparturesResponse(payload: unknown): DeparturesResponse {
  const response = requireRecord(payload, "partidas");
  const source = requireDataMode(response.source);

  return {
    network: requireNetworkSlug(response.network),
    station: parseStation(response.station),
    source,
    warning: response.warning === "live_unavailable" ? "live_unavailable" : null,
    generatedAt: requireString(response.generatedAt, "data de atualização"),
    groups: requireArray(response.groups, "grupos de partidas").map((group) => {
      const groupRecord = requireRecord(group, "grupo de partidas");
      return {
        line: requireString(groupRecord.line, "linha"),
        destination: requireString(groupRecord.destination, "destino"),
        source: requireDataMode(groupRecord.source),
        trains: requireArray(groupRecord.trains, "comboios").map(parseDepartureTrain),
      };
    }),
  };
}

export function parseStatusResponse(payload: unknown): StatusResponse {
  const response = requireRecord(payload, "estado das linhas");
  const availability = response.availability;
  if (availability !== "live" && availability !== "unavailable") {
    throw new Error("A disponibilidade do estado das linhas é inválida.");
  }

  return {
    network: requireNetworkSlug(response.network),
    availability,
    generatedAt: requireString(response.generatedAt, "data de atualização"),
    lines: requireArray(response.lines, "linhas").map((lineStatus) => {
      const lineRecord = requireRecord(lineStatus, "estado da linha");
      const state = lineRecord.state;
      if (!isLineState(state)) {
        throw new Error("O estado de uma linha é inválido.");
      }

      return {
        line: requireString(lineRecord.line, "linha"),
        state,
        label: requireString(lineRecord.label, "descrição do estado"),
        reason: requireStringOrEmpty(lineRecord.reason, "motivo do estado"),
      };
    }),
  };
}

function parseNetwork(network: unknown): Network {
  const networkRecord = requireRecord(network, "rede");
  const id = networkRecord.id;
  if (id !== "lisbon" && id !== "porto") {
    throw new Error("O identificador de uma rede é inválido.");
  }

  return {
    id,
    slug: requireNetworkSlug(networkRecord.slug),
    label: requireString(networkRecord.label, "nome da rede"),
    shortLabel: requireString(networkRecord.shortLabel, "nome curto da rede"),
    dataMode: requireDataMode(networkRecord.dataMode),
    statusLines: requireStringArray(networkRecord.statusLines, "linhas da rede"),
    stations: requireArray(networkRecord.stations, "estações").map(parseStation),
  };
}

function parseStation(station: unknown): Station {
  const stationRecord = requireRecord(station, "estação");
  return {
    code: requireString(stationRecord.code, "código da estação"),
    name: requireString(stationRecord.name, "nome da estação"),
    lines: requireStringArray(stationRecord.lines, "linhas da estação"),
  };
}

function parseDepartureTrain(train: unknown): DepartureTrain {
  const trainRecord = requireRecord(train, "comboio");
  return {
    wait: requireString(trainRecord.wait, "tempo de espera"),
    seconds: requireNullableNumber(trainRecord.seconds, "segundos"),
    minutes: requireNullableNumber(trainRecord.minutes, "minutos"),
    time: requireNullableString(trainRecord.time, "hora prevista"),
    source: requireDataMode(trainRecord.source),
  };
}

function asRecord(payload: unknown): UnknownRecord | null {
  return typeof payload === "object" && payload !== null && !Array.isArray(payload)
    ? payload as UnknownRecord
    : null;
}

function requireRecord(payload: unknown, label: string): UnknownRecord {
  const record = asRecord(payload);
  if (!record) throw new Error(`O campo ${label} tem um formato inválido.`);
  return record;
}

function requireArray(payload: unknown, label: string): unknown[] {
  if (!Array.isArray(payload)) throw new Error(`O campo ${label} tem um formato inválido.`);
  return payload;
}

function requireString(payload: unknown, label: string): string {
  if (typeof payload !== "string" || !payload.trim()) {
    throw new Error(`O campo ${label} tem um formato inválido.`);
  }
  return payload;
}

function requireStringOrEmpty(payload: unknown, label: string): string {
  if (typeof payload !== "string") {
    throw new Error(`O campo ${label} tem um formato inválido.`);
  }
  return payload;
}

function requireNullableString(payload: unknown, label: string): string | null {
  if (payload === null) return null;
  if (typeof payload !== "string") {
    throw new Error(`O campo ${label} tem um formato inválido.`);
  }
  return payload;
}

function requireNullableNumber(payload: unknown, label: string): number | null {
  if (payload === null) return null;
  if (typeof payload !== "number" || !Number.isFinite(payload)) {
    throw new Error(`O campo ${label} tem um formato inválido.`);
  }
  return payload;
}

function requireStringArray(payload: unknown, label: string): string[] {
  const strings = requireArray(payload, label);
  if (!strings.every((entry) => typeof entry === "string" && entry.trim())) {
    throw new Error(`O campo ${label} tem um formato inválido.`);
  }
  return strings as string[];
}

function requireNetworkSlug(payload: unknown): NetworkSlug {
  if (payload !== "lisboa" && payload !== "porto") {
    throw new Error("O identificador da rede é inválido.");
  }
  return payload;
}

function requireDataMode(payload: unknown): DataMode {
  if (payload !== "live" && payload !== "estimated") {
    throw new Error("A origem dos tempos é inválida.");
  }
  return payload;
}

function isLineState(payload: unknown): payload is LineState {
  return ["operational", "delayed", "interrupted", "unknown"].includes(String(payload));
}
