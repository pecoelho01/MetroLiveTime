export type HealthStatus = "available" | "degraded" | "unavailable";

export interface HealthLineCheck {
  name: string;
  status: HealthStatus;
  detail: string;
  received?: boolean;
}

export interface HealthCheck {
  id: string;
  name: string;
  status: HealthStatus;
  latencyMs: number;
  detail: string;
  statusCode?: number | null;
  lineChecks?: HealthLineCheck[];
}

export interface HealthPayload {
  status: HealthStatus;
  checkedAt: string;
  checks: HealthCheck[];
  configuration: {
    metroCredentials: boolean;
    interruptionHistory: boolean;
  };
}

export const healthStatusLabels: Record<HealthStatus, string> = {
  available: "Disponível",
  degraded: "Condicionado",
  unavailable: "Indisponível",
};
