import { distanceInMeters } from "@/app/lib/geo";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

export interface JourneySegment {
  line: string;
  codes: string[];
}

interface JourneyState {
  code: string;
  line: string;
}

/** Estado da pesquisa de Dijkstra; cada nó é a combinação estação + linha. */
interface PathSearch {
  distances: Map<string, number>;
  previous: Map<string, string>;
  unvisited: Set<string>;
}

// O custo de mudar de linha equivale a três paragens, para preferir percursos diretos.
const COST_PER_STOP = 1;
const COST_PER_TRANSFER = 3;

export function findJourneyPath(
  origin: Station,
  destination: Station,
  network: NetworkConfig,
): JourneySegment[] | null {
  const search = searchShortestPaths(origin, network);

  const destinationKey = destination.lines
    .map((line) => stateKey(destination.code, line))
    .filter((key) => search.distances.has(key))
    .sort((left, right) => distanceTo(search, left) - distanceTo(search, right))[0];
  if (!destinationKey) return null;

  const segments = groupStatesIntoSegments(rebuildPath(search.previous, destinationKey));
  return segments.length > 0 ? segments : null;
}

function searchShortestPaths(origin: Station, network: NetworkConfig): PathSearch {
  const search: PathSearch = {
    distances: new Map(),
    previous: new Map(),
    unvisited: new Set(),
  };

  for (const line of origin.lines) {
    const key = stateKey(origin.code, line);
    search.distances.set(key, 0);
    search.unvisited.add(key);
  }

  while (search.unvisited.size > 0) {
    const currentKey = [...search.unvisited]
      .sort((left, right) => distanceTo(search, left) - distanceTo(search, right))[0];
    search.unvisited.delete(currentKey);
    visitNeighbours(search, currentKey, network);
  }

  return search;
}

function visitNeighbours(search: PathSearch, currentKey: string, network: NetworkConfig) {
  const [stationCode, line] = currentKey.split("|");
  const currentDistance = distanceTo(search, currentKey);
  const station = network.stations.find((candidate) => candidate.code === stationCode);
  const route = network.lineRoutes[line] || [];
  const stationIndex = route.indexOf(stationCode);

  const adjacentStationCodes = [route[stationIndex - 1], route[stationIndex + 1]].filter(Boolean);
  for (const nextCode of adjacentStationCodes) {
    visitState(search, stateKey(nextCode, line), currentKey, currentDistance + COST_PER_STOP);
  }

  const transferLines = station?.lines.filter((candidate) => candidate !== line) || [];
  for (const nextLine of transferLines) {
    visitState(search, stateKey(stationCode, nextLine), currentKey, currentDistance + COST_PER_TRANSFER);
  }
}

function visitState(search: PathSearch, nextKey: string, currentKey: string, distance: number) {
  if (distance >= distanceTo(search, nextKey)) return;
  search.distances.set(nextKey, distance);
  search.previous.set(nextKey, currentKey);
  search.unvisited.add(nextKey);
}

function distanceTo(search: PathSearch, key: string): number {
  return search.distances.get(key) ?? Infinity;
}

function rebuildPath(previous: Map<string, string>, destinationKey: string): JourneyState[] {
  const states: JourneyState[] = [];
  let cursor: string | undefined = destinationKey;
  while (cursor) {
    const [code, line] = cursor.split("|");
    states.unshift({ code, line });
    cursor = previous.get(cursor);
  }
  return states;
}

/** Junta estados consecutivos na mesma linha; uma mudança de linha abre um novo segmento. */
function groupStatesIntoSegments(states: JourneyState[]): JourneySegment[] {
  const segments: JourneySegment[] = [];
  let segment: JourneySegment = { line: states[0].line, codes: [states[0].code] };

  for (const state of states.slice(1)) {
    const previousCode = segment.codes.at(-1);
    if (state.code === previousCode && state.line !== segment.line) {
      if (segment.codes.length > 1) segments.push(segment);
      segment = { line: state.line, codes: [state.code] };
    } else if (state.code !== previousCode) {
      segment.codes.push(state.code);
    }
  }
  if (segment.codes.length > 1) segments.push(segment);
  return segments;
}

function stateKey(stationCode: string, line: string): string {
  return `${stationCode}|${line}`;
}

export function journeyDirection(segment: JourneySegment, network: NetworkConfig): Station | null {
  const route = network.lineRoutes[segment.line] || [];
  const startIndex = route.indexOf(segment.codes[0]);
  const endIndex = route.indexOf(segment.codes.at(-1) || "");
  const terminalCode = endIndex > startIndex ? route.at(-1) : route[0];
  return network.stations.find((station) => station.code === terminalCode) ?? null;
}

export function bestDestinationStation(
  origin: Station,
  coordinates: [number, number],
  network: NetworkConfig,
): { station: Station; segments: JourneySegment[]; walkingDistance: number } | null {
  return network.stations
    .flatMap((station) => {
      const stationCoordinates = network.coordinates[station.code];
      if (!stationCoordinates) return [];
      const segments = station.code === origin.code ? [] : findJourneyPath(origin, station, network);
      if (station.code !== origin.code && !segments) return [];
      return [{
        station,
        segments: segments || [],
        walkingDistance: distanceInMeters(stationCoordinates, coordinates),
      }];
    })
    .sort((left, right) => left.walkingDistance - right.walkingDistance)[0] ?? null;
}
