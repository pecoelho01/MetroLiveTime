import type { JourneySegment } from "@/app/(metro)/[network]/viagem/lib/journey-planner";
import type { Station } from "@/app/lib/metro/types";

export type Coordinates = [number, number];

export interface DestinationSuggestion {
  type: "station" | "place";
  label: string;
  name: string;
  secondaryLabel: string;
  placeType: string;
  source: "local" | "google";
  coordinates?: Coordinates;
  stationCode?: string;
  placeId?: string;
}

export interface ResolvedDestinationSuggestion extends DestinationSuggestion {
  coordinates: Coordinates;
}

export interface RecommendedExit {
  label: string;
  latitude: number;
  longitude: number;
  elevator?: boolean;
}

export interface JourneyResult {
  origin: Station;
  destination: Station;
  place: ResolvedDestinationSuggestion;
  segments: JourneySegment[];
  walkingDistance: number;
  recommendedExit: RecommendedExit | null;
  fullTransitOnly?: boolean;
}
