import { distanceInMeters } from "@/app/lib/geo";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

export { distanceInMeters } from "@/app/lib/geo";

export interface JourneySegment {
  line: string;
  codes: string[];
}

interface JourneyState {
  code: string;
  line: string;
}

export function findJourneyPath(
  origin: Station,
  destination: Station,
  network: NetworkConfig,
): JourneySegment[] | null {
  const distances = new Map<string, number>();
  const previous = new Map<string, string>();
  const unvisited = new Set<string>();

  for (const line of origin.lines) {
    const key = stateKey(origin.code, line);
    distances.set(key, 0);
    unvisited.add(key);
  }

  while (unvisited.size > 0) {
    const currentKey = [...unvisited].sort((left, right) => {
      return (distances.get(left) ?? Infinity) - (distances.get(right) ?? Infinity);
    })[0];
    if (!currentKey) break;

    unvisited.delete(currentKey);
    const [stationCode, line] = currentKey.split("|");
    const currentDistance = distances.get(currentKey) ?? Infinity;
    const station = network.stations.find((candidate) => candidate.code === stationCode);
    const route = network.lineRoutes[line] || [];
    const stationIndex = route.indexOf(stationCode);

    for (const nextCode of [route[stationIndex - 1], route[stationIndex + 1]].filter(Boolean)) {
      visitState(stateKey(nextCode, line), currentKey, currentDistance + 1, distances, previous, unvisited);
    }

    for (const nextLine of station?.lines.filter((candidate) => candidate !== line) || []) {
      visitState(stateKey(stationCode, nextLine), currentKey, currentDistance + 3, distances, previous, unvisited);
    }
  }

  const destinationKey = destination.lines
    .map((line) => stateKey(destination.code, line))
    .filter((key) => distances.has(key))
    .sort((left, right) => (distances.get(left) ?? Infinity) - (distances.get(right) ?? Infinity))[0];
  if (!destinationKey) return null;

  const states: JourneyState[] = [];
  let cursor: string | undefined = destinationKey;
  while (cursor) {
    const [code, line] = cursor.split("|");
    states.unshift({ code, line });
    cursor = previous.get(cursor);
  }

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
  return segments.length > 0 ? segments : null;
}

function stateKey(stationCode: string, line: string): string {
  return `${stationCode}|${line}`;
}

function visitState(
  nextKey: string,
  currentKey: string,
  distance: number,
  distances: Map<string, number>,
  previous: Map<string, string>,
  unvisited: Set<string>,
) {
  if (distance >= (distances.get(nextKey) ?? Infinity)) return;
  distances.set(nextKey, distance);
  previous.set(nextKey, currentKey);
  unvisited.add(nextKey);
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
