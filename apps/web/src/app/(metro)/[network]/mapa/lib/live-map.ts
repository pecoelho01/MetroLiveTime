import { directionSide } from "@/app/(metro)/[network]/lib/departures";
import type { ProjectedPoint } from "@/app/(metro)/[network]/mapa/lib/map-projection";
import { normalizeText } from "@/app/lib/text";
import {
  destinationLineOptions,
  destinationLines,
  destinationNames,
} from "@/app/lib/metro/lisbon/data";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

const BETWEEN_STATIONS_SECONDS = 105;
const STATION_DWELL_SECONDS = 20;

type DataRecord = Record<string, unknown>;
type TravelDirection = "toward-start" | "toward-end";

interface TrainSample {
  seconds: number;
  stationCode: string;
  stationIndex: number;
}

interface GroupedTrain {
  id: string;
  vehicleId: string;
  line: string;
  route: string[];
  direction: string;
  directionSign: 1 | -1;
  destinationCode: string;
  samples: TrainSample[];
}

export interface LiveTrain {
  id: string;
  vehicleId: string;
  line: string;
  route: string[];
  direction: string;
  directionSign: 1 | -1;
  destinationCode: string;
  stationCode: string;
  anchorStationIndex: number;
  anchorArrivalAt: number;
  seconds: number;
}

export interface LiveTrainPosition extends ProjectedPoint {
  angle: number;
  nextStationCode: string;
  stopped: boolean;
}

export function liveTrainsFromPayload(
  payload: unknown,
  network: NetworkConfig,
  options: {
    fetchedAt?: number;
    followedTrainId?: string;
    preferredStationCode?: string;
  } = {},
): LiveTrain[] {
  const fetchedAt = options.fetchedAt ?? Date.now();
  const trains = new Map<string, GroupedTrain>();

  for (const record of recordsFromPayload(payload)) {
    const station = findRecordStation(record, network);
    if (!station) {
      continue;
    }

    for (const prediction of recordPredictions(record)) {
      const train = createGroupedTrain(
        prediction,
        record,
        station,
        network,
      );
      if (!train) {
        continue;
      }

      const existingTrain = trains.get(train.id);
      if (existingTrain) {
        existingTrain.samples.push(...train.samples);
      } else {
        trains.set(train.id, train);
      }
    }
  }

  return [...trains.values()]
    .map((train) => finalizeTrain(train, fetchedAt, options))
    .sort((left, right) => (
      network.statusLines.indexOf(left.line)
      - network.statusLines.indexOf(right.line)
      || left.anchorArrivalAt - right.anchorArrivalAt
    ));
}

export function liveTrainPosition(
  train: LiveTrain,
  projection: Record<string, ProjectedPoint>,
  now = Date.now(),
): LiveTrainPosition | null {
  const secondsToAnchor = (train.anchorArrivalAt - now) / 1_000;

  if (secondsToAnchor > 0) {
    return positionBeforeAnchor(train, secondsToAnchor, projection);
  }

  return positionAfterAnchor(train, Math.abs(secondsToAnchor), projection);
}

function recordsFromPayload(payload: unknown): DataRecord[] {
  if (Array.isArray(payload)) {
    return payload.filter(isRecord);
  }
  if (!isRecord(payload)) {
    return [];
  }
  if (Array.isArray(payload.resposta)) {
    return payload.resposta.filter(isRecord);
  }
  if (Array.isArray(payload.response)) {
    return payload.response.filter(isRecord);
  }
  return [];
}

function isRecord(value: unknown): value is DataRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findRecordStation(
  record: DataRecord,
  network: NetworkConfig,
): Station | null {
  const stationCode = String(
    field(record, ["stop_id", "stopid", "estacao", "station"]) ?? "",
  ).toUpperCase();

  return network.stations.find(
    (station) => station.code === stationCode,
  ) ?? null;
}

function recordPredictions(record: DataRecord) {
  return [1, 2, 3].flatMap((position) => {
    const suffix = position === 1 ? "" : String(position);
    const seconds = Number(field(record, [
      `tempochegada${position}`,
      `tempo${suffix}`,
      `seconds${suffix}`,
    ]));
    const vehicleId = String(field(record, [
      position === 1 ? "comboio" : `comboio${position}`,
      position === 1 ? "train" : `train${position}`,
      position === 1 ? "vehicle" : `vehicle${position}`,
      position === 1 ? "vehicleid" : `vehicleid${position}`,
    ]) ?? "").trim();
    const destination = field(record, [
      position === 1 ? "destino" : `destino${position}`,
      position === 1 ? "destination" : `destination${position}`,
    ]) ?? field(record, ["destino", "destination", "sentido"]);

    if (!vehicleId || !Number.isFinite(seconds)) {
      return [];
    }

    return [{
      vehicleId,
      seconds: Math.max(0, seconds),
      destination,
    }];
  });
}

function createGroupedTrain(
  prediction: ReturnType<typeof recordPredictions>[number],
  record: DataRecord,
  station: Station,
  network: NetworkConfig,
): GroupedTrain | null {
  const destinationValue = prediction.destination;
  const line = resolveLine(
    field(record, ["linha", "line"]),
    destinationValue,
    station,
    network,
  );
  const route = network.lineRoutes[line] || [];
  const stationIndex = route.indexOf(station.code);
  const destinationStationCode = resolveDestinationStationCode(
    destinationValue,
    network,
  );
  const side = directionSide(
    line,
    station.code,
    destinationStationCode,
    network,
  ) as TravelDirection | "";

  if (!line || !route.length || stationIndex < 0 || !side) {
    return null;
  }

  const directionSign = side === "toward-end" ? 1 : -1;
  const terminalCode = directionSign > 0 ? route.at(-1) : route[0];
  if (!terminalCode) {
    return null;
  }

  return {
    id: `${line}|${side}|${terminalCode}|${prediction.vehicleId}`,
    vehicleId: prediction.vehicleId,
    line,
    route,
    direction: destinationLabel(destinationValue, network),
    directionSign,
    destinationCode: terminalCode,
    samples: [{
      seconds: prediction.seconds,
      stationCode: station.code,
      stationIndex,
    }],
  };
}

function finalizeTrain(
  train: GroupedTrain,
  fetchedAt: number,
  options: {
    followedTrainId?: string;
    preferredStationCode?: string;
  },
): LiveTrain {
  const preferredSample = train.id === options.followedTrainId
    ? train.samples.find(
      (sample) => sample.stationCode === options.preferredStationCode,
    )
    : undefined;
  const anchor = preferredSample ?? train.samples
    .slice()
    .sort((left, right) => left.seconds - right.seconds)[0];

  return {
    id: train.id,
    vehicleId: train.vehicleId,
    line: train.line,
    route: train.route,
    direction: train.direction,
    directionSign: train.directionSign,
    destinationCode: train.destinationCode,
    stationCode: anchor.stationCode,
    anchorStationIndex: anchor.stationIndex,
    anchorArrivalAt: fetchedAt + anchor.seconds * 1_000,
    seconds: Math.min(...train.samples.map((sample) => sample.seconds)),
  };
}

function field(record: DataRecord, names: string[]): unknown {
  return Object.entries(record).find(
    ([key]) => names.includes(normalizeText(key)),
  )?.[1];
}

function resolveLine(
  apiLine: unknown,
  destinationValue: unknown,
  station: Station,
  network: NetworkConfig,
): string {
  const normalizedApiLine = normalizeLine(apiLine, network);
  if (normalizedApiLine) {
    return normalizedApiLine;
  }

  const destinationKey = String(destinationValue ?? "");
  const lineOptions = destinationLineOptions as unknown as Record<
    string,
    string[]
  >;
  const linesByDestination = destinationLines as Record<string, string>;
  const candidates = lineOptions[destinationKey]
    ?? (linesByDestination[destinationKey]
      ? [linesByDestination[destinationKey]]
      : []);

  return station.lines.find((line) => candidates.includes(line))
    ?? candidates[0]
    ?? station.lines[0]
    ?? "";
}

function normalizeLine(
  value: unknown,
  network: NetworkConfig,
): string {
  const normalized = normalizeText(value);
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

  return aliases[normalized]
    ?? Object.keys(network.lineClass).find(
      (line) => normalizeText(line) === normalized,
    )
    ?? "";
}

function resolveDestinationStationCode(
  value: unknown,
  network: NetworkConfig,
): string {
  const destinationKey = String(value ?? "").trim();
  if (network.stations.some((station) => station.code === destinationKey)) {
    return destinationKey;
  }

  const label = destinationLabel(destinationKey, network);
  return network.stations.find(
    (station) => normalizeText(station.name) === normalizeText(label),
  )?.code ?? "";
}

function destinationLabel(
  value: unknown,
  network: NetworkConfig,
): string {
  const destinationKey = String(value ?? "");
  const officialName = (
    destinationNames as unknown as Record<string, string>
  )[destinationKey];
  const stationName = network.stations.find(
    (station) => station.code === destinationKey,
  )?.name;

  return officialName ?? stationName ?? destinationKey;
}

function positionBeforeAnchor(
  train: LiveTrain,
  secondsToAnchor: number,
  projection: Record<string, ProjectedPoint>,
): LiveTrainPosition | null {
  let currentIndex = train.anchorStationIndex;
  let remainingSeconds = Math.max(0, secondsToAnchor);

  while (currentIndex >= 0 && currentIndex < train.route.length) {
    const previousIndex = currentIndex - train.directionSign;
    if (previousIndex < 0 || previousIndex >= train.route.length) {
      return stationPosition(train, currentIndex, projection);
    }

    if (remainingSeconds <= BETWEEN_STATIONS_SECONDS) {
      const progress = 1 - clamp(
        remainingSeconds / BETWEEN_STATIONS_SECONDS,
        0,
        1,
      );
      return betweenStationsPosition(
        train,
        previousIndex,
        currentIndex,
        progress,
        projection,
      );
    }

    remainingSeconds -= BETWEEN_STATIONS_SECONDS;
    if (remainingSeconds <= STATION_DWELL_SECONDS) {
      return stationPosition(train, previousIndex, projection);
    }

    remainingSeconds -= STATION_DWELL_SECONDS;
    currentIndex = previousIndex;
  }

  return null;
}

function positionAfterAnchor(
  train: LiveTrain,
  secondsSinceAnchor: number,
  projection: Record<string, ProjectedPoint>,
): LiveTrainPosition | null {
  let currentIndex = train.anchorStationIndex;
  let elapsedSeconds = Math.max(0, secondsSinceAnchor);

  if (elapsedSeconds <= STATION_DWELL_SECONDS) {
    return stationPosition(train, currentIndex, projection);
  }
  elapsedSeconds -= STATION_DWELL_SECONDS;

  while (currentIndex >= 0 && currentIndex < train.route.length) {
    const nextIndex = currentIndex + train.directionSign;
    if (nextIndex < 0 || nextIndex >= train.route.length) {
      return stationPosition(train, currentIndex, projection);
    }

    if (elapsedSeconds <= BETWEEN_STATIONS_SECONDS) {
      return betweenStationsPosition(
        train,
        currentIndex,
        nextIndex,
        clamp(elapsedSeconds / BETWEEN_STATIONS_SECONDS, 0, 1),
        projection,
      );
    }

    elapsedSeconds -= BETWEEN_STATIONS_SECONDS;
    currentIndex = nextIndex;
    if (elapsedSeconds <= STATION_DWELL_SECONDS) {
      return stationPosition(train, currentIndex, projection);
    }
    elapsedSeconds -= STATION_DWELL_SECONDS;
  }

  return null;
}

function stationPosition(
  train: LiveTrain,
  stationIndex: number,
  projection: Record<string, ProjectedPoint>,
): LiveTrainPosition | null {
  const point = projection[train.route[stationIndex]];
  if (!point) {
    return null;
  }

  const nextIndex = stationIndex + train.directionSign;
  const previousIndex = stationIndex - train.directionSign;
  const angleTarget = projection[train.route[nextIndex]]
    ?? projection[train.route[previousIndex]]
    ?? point;

  return {
    ...point,
    angle: angleBetween(point, angleTarget),
    nextStationCode: train.route[nextIndex] ?? train.route[stationIndex],
    stopped: true,
  };
}

function betweenStationsPosition(
  train: LiveTrain,
  fromIndex: number,
  toIndex: number,
  progress: number,
  projection: Record<string, ProjectedPoint>,
): LiveTrainPosition | null {
  const from = projection[train.route[fromIndex]];
  const to = projection[train.route[toIndex]];
  if (!from || !to) {
    return null;
  }

  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
    angle: angleBetween(from, to),
    nextStationCode: train.route[toIndex],
    stopped: false,
  };
}

function angleBetween(
  from: ProjectedPoint,
  to: ProjectedPoint,
): number {
  const angle = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
  return Number.isFinite(angle) ? angle : 0;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}
