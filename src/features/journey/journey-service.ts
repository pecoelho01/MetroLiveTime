import {
  bestDestinationStation,
  distanceInMeters,
  findJourneyPath,
} from "@/features/journey/journey-planner";
import { lisbonTransportInterfaces } from "@/features/journey/data";
import type {
  Coordinates,
  DestinationSuggestion,
  JourneyResult,
  RecommendedExit,
} from "@/features/journey/types";
import { normalizeText } from "@/lib/text";
import type { NetworkConfig, Station } from "@/networks/types";

const MAX_METRO_WALKING_DISTANCE = 1_200;

interface GeocodePlace {
  name: string;
  latitude: number;
  longitude: number;
}

interface TransportInterface {
  stationCode: string;
  keywords: string[];
}

export class JourneyPlanningError extends Error {
  constructor(public readonly code: "destination_not_found" | "route_not_found") {
    super(code);
  }
}

export async function searchPlaces(
  query: string,
  network: NetworkConfig,
  signal?: AbortSignal,
): Promise<DestinationSuggestion[]> {
  const response = await fetch(
    `/api/geocode?q=${encodeURIComponent(query)}&network=${network.id}`,
    { signal },
  );
  const places = await response.json() as GeocodePlace[];

  if (!response.ok || !Array.isArray(places)) {
    return [];
  }

  return places.map(placeToSuggestion);
}

export async function resolveDestination(
  input: string,
  selection: DestinationSuggestion | null,
  network: NetworkConfig,
): Promise<DestinationSuggestion> {
  const query = input.trim();
  const normalizedQuery = normalizeJourneyInput(query);

  if (
    selection
    && normalizeJourneyInput(selection.label) === normalizedQuery
  ) {
    return selection;
  }

  const station = network.stations.find(
    (candidate) => normalizeJourneyInput(candidate.name) === normalizedQuery,
  );
  const stationSuggestion = station && createStationSuggestion(station, network);

  if (stationSuggestion) {
    return stationSuggestion;
  }

  const [place] = await searchPlaces(query, network);
  if (!place) {
    throw new JourneyPlanningError("destination_not_found");
  }

  return place;
}

export function findStation(
  input: string,
  network: NetworkConfig,
): Station | undefined {
  const query = normalizeJourneyInput(input);

  return network.stations.find((station) => (
    normalizeJourneyInput(station.name) === query
    || normalizeJourneyInput(station.code) === query
  ));
}

export async function createJourney(
  origin: Station,
  destination: DestinationSuggestion,
  destinationQuery: string,
  network: NetworkConfig,
): Promise<JourneyResult> {
  const recommendation = bestDestinationStation(
    origin,
    destination.coordinates,
    network,
  );

  if (!recommendation) {
    throw new JourneyPlanningError("route_not_found");
  }

  if (recommendation.walkingDistance <= MAX_METRO_WALKING_DISTANCE) {
    return createMetroJourney(origin, destination, recommendation, network);
  }

  return createLongDistanceJourney(
    origin,
    destination,
    destinationQuery,
    recommendation.walkingDistance,
    network,
  );
}

export function createStationSuggestion(
  station: Station,
  network: NetworkConfig,
): DestinationSuggestion | null {
  const coordinates = network.coordinates[station.code];
  if (!coordinates) {
    return null;
  }

  return {
    type: "station",
    label: station.name,
    name: station.name,
    coordinates,
    stationCode: station.code,
  };
}

async function createMetroJourney(
  origin: Station,
  destination: DestinationSuggestion,
  recommendation: NonNullable<ReturnType<typeof bestDestinationStation>>,
  network: NetworkConfig,
): Promise<JourneyResult> {
  const recommendedExit = await findRecommendedExit(
    recommendation.station,
    destination.coordinates,
    network,
  );
  const walkingDistance = recommendedExit
    ? distanceInMeters(
      [recommendedExit.latitude, recommendedExit.longitude],
      destination.coordinates,
    )
    : recommendation.walkingDistance;

  return {
    origin,
    destination: recommendation.station,
    place: destination,
    segments: recommendation.segments,
    walkingDistance,
    recommendedExit,
  };
}

async function createLongDistanceJourney(
  origin: Station,
  destination: DestinationSuggestion,
  destinationQuery: string,
  walkingDistance: number,
  network: NetworkConfig,
): Promise<JourneyResult> {
  const transportInterface = findTransportInterface(destinationQuery, network);

  if (!transportInterface) {
    return {
      origin,
      destination: origin,
      place: destination,
      segments: [],
      walkingDistance,
      recommendedExit: null,
      fullTransitOnly: true,
    };
  }

  const interfaceStation = network.stations.find(
    (station) => station.code === transportInterface.stationCode,
  );
  if (!interfaceStation) {
    throw new JourneyPlanningError("route_not_found");
  }

  const segments = interfaceStation.code === origin.code
    ? []
    : findJourneyPath(origin, interfaceStation, network);
  if (!segments) {
    throw new JourneyPlanningError("route_not_found");
  }

  return {
    origin,
    destination: interfaceStation,
    place: destination,
    segments,
    walkingDistance: 0,
    recommendedExit: await findRecommendedExit(
      interfaceStation,
      destination.coordinates,
      network,
    ),
  };
}

function findTransportInterface(
  destinationQuery: string,
  network: NetworkConfig,
): TransportInterface | null {
  if (network.id !== "lisbon") {
    return null;
  }

  const normalizedQuery = normalizeText(destinationQuery);
  const interfaces = lisbonTransportInterfaces as unknown as TransportInterface[];

  return interfaces.find((transportInterface) => (
    transportInterface.keywords.some((keyword) => (
      normalizedQuery.includes(normalizeText(keyword))
    ))
  )) ?? null;
}

function normalizeJourneyInput(value: string): string {
  return normalizeText(value.trim());
}

async function findRecommendedExit(
  station: Station,
  destination: Coordinates,
  network: NetworkConfig,
): Promise<RecommendedExit | null> {
  const coordinates = network.coordinates[station.code];
  if (!coordinates || network.id !== "lisbon") {
    return null;
  }

  try {
    const searchParams = new URLSearchParams({
      name: station.name,
      code: station.code,
      lat: String(coordinates[0]),
      lon: String(coordinates[1]),
    });
    const response = await fetch(`/api/station-exits?${searchParams}`);
    const exits = await response.json() as RecommendedExit[];

    if (!response.ok || !Array.isArray(exits) || exits.length === 0) {
      return null;
    }

    const sortedExits = [...exits].sort((left, right) => (
      distanceFromExit(left, destination) - distanceFromExit(right, destination)
    ));
    const selectedExit = sortedExits[0];

    return {
      ...selectedExit,
      label: `${selectedExit.elevator ? "Elevador — " : ""}${selectedExit.label || "Saída recomendada"}`,
    };
  } catch {
    return null;
  }
}

function distanceFromExit(
  exit: RecommendedExit,
  destination: Coordinates,
): number {
  return distanceInMeters(
    [exit.latitude, exit.longitude],
    destination,
  );
}

function placeToSuggestion(place: GeocodePlace): DestinationSuggestion {
  return {
    type: "place",
    label: place.name,
    name: place.name,
    coordinates: [place.latitude, place.longitude],
  };
}
