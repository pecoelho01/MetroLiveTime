import type { DepartureGroup } from "@/features/departures/departures";

export interface DeparturesViewState {
  groups: DepartureGroup[];
  loading: boolean;
  estimatedFallback: boolean;
  updatedAt: Date | null;
  refresh: () => Promise<void>;
}
