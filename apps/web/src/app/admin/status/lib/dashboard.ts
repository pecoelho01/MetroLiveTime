import type {
  HealthCheck,
  HealthStatus,
} from "@/app/admin/status/lib/types";

export interface AttentionItem {
  id: string;
  name: string;
  detail: string;
  status: Exclude<HealthStatus, "available">;
}

export const statusPriority: Record<HealthStatus, number> = {
  unavailable: 0,
  degraded: 1,
  available: 2,
};

export function countStatuses(
  checks: HealthCheck[],
): Record<HealthStatus, number> {
  return checks.reduce<Record<HealthStatus, number>>((counts, check) => {
    counts[check.status] += 1;
    return counts;
  }, { available: 0, degraded: 0, unavailable: 0 });
}

export function createAttentionItems(checks: HealthCheck[]): AttentionItem[] {
  const serviceItems: AttentionItem[] = checks.flatMap((check) => (
    isAttentionStatus(check.status)
      ? [{
        id: check.id,
        name: check.name,
        detail: check.detail,
        status: check.status,
      }]
      : []
  ));
  const operationalItems: AttentionItem[] = checks.flatMap((check) => (
    check.lineChecks?.flatMap((line) => (
      isAttentionStatus(line.status)
        ? [{
          id: `${check.id}-${line.name}`,
          name: `${check.name} · Linha ${line.name}`,
          detail: line.detail,
          status: line.status,
        }]
        : []
    )) ?? []
  ));

  return [...serviceItems, ...operationalItems].sort((left, right) => (
    statusPriority[left.status] - statusPriority[right.status]
  ));
}

function isAttentionStatus(
  status: HealthStatus,
): status is AttentionItem["status"] {
  return status !== "available";
}
