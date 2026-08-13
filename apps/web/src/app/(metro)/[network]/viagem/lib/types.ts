import type { JourneySegment } from "@/app/(metro)/[network]/viagem/lib/journey-planner";
import type { Station } from "@/app/lib/metro/types";

export type Coordinates = [number, number];

export interface DestinationSuggestion {
  type: "station" | "place";
  label: string;
  name: string;
  coordinates: Coordinates;
  stationCode?: string;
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
  place: DestinationSuggestion;
  segments: JourneySegment[];
  walkingDistance: number;
  recommendedExit: RecommendedExit | null;
  fullTransitOnly?: boolean;
}
