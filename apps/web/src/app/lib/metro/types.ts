export type NetworkId = "lisbon" | "porto";
export type NetworkSlug = "lisboa" | "porto";

export interface Station {
  code: string;
  name: string;
  lines: string[];
}

export interface NetworkConfig {
  id: NetworkId;
  slug: NetworkSlug;
  label: string;
  shortLabel: string;
  dataMode: "live" | "estimated";
  sunlightCoordinates: [number, number];
  destinationSearchBounds: {
    low: { latitude: number; longitude: number };
    high: { latitude: number; longitude: number };
  };
  stations: Station[];
  lineClass: Record<string, string>;
  coordinates: Record<string, [number, number]>;
  lineRoutes: Record<string, string[]>;
  lineTerminals: Record<string, string[]>;
  lineHeadwayMinutes: Record<string, number>;
  statusLines: string[];
}
