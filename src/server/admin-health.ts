import type {
  HealthCheck,
  HealthLineCheck,
  HealthStatus,
} from "@/app/admin/status/lib/types";
import { normalizeText } from "@/app/lib/text";
import { elevatorsService } from "@/server/features/elevators/elevators.service";
import { lineStatusService } from "@/server/features/line-status/line-status.service";
import {
  isWaitingPayload,
  stationsService,
} from "@/server/features/stations/stations.service";
import { getInterruptionSummary } from "@/server/interruptions";
import { asRecord, createHttpError, type HttpError } from "@/server/http";

const LINES = ["Azul", "Amarela", "Verde", "Vermelha"];

interface CheckResult {
  detail: string;
  status: HealthStatus;
  lineChecks?: HealthLineCheck[];
}

export async function getAdminHealth() {
  const checks = await Promise.all([
    runCheck("line-status", "Estado das linhas", async () => {
      const result = asRecord(await lineStatusService.getStatus());
      const response = asRecord(result?.resposta);
      if (!response) throw createHttpError("Resposta inválida.", 502);
      const lineChecks = LINES.map((name) => {
        const value = String(response[name.toLowerCase()] || "").trim();
        return {
          name,
          received: Boolean(value),
          status: lineStatus(value),
          detail: normalizeText(value) === "ok"
            ? "Operacional"
            : value || "Sem informação",
        } satisfies HealthLineCheck;
      });
      const received = lineChecks.filter((line) => line.received).length;

      return {
        detail: `${received} / ${LINES.length} linhas com estado atualizado`,
        status: statusFromAvailableCount(received, LINES.length),
        lineChecks,
      };
    }),
    runCheck("waiting-times", "Tempos em tempo real", async () => {
      const result = await stationsService.getDepartures("ALL");
      if (!isWaitingPayload(result)) throw createHttpError("Resposta inválida.", 502);
      return `${result.resposta.length} registos recebidos`;
    }),
    runCheck("elevators", "Elevadores", async () => {
      const result = await elevatorsService.getStatus();
      const total = result.stations.reduce((sum, station) => sum + station.total, 0);
      const operational = result.stations.reduce((sum, station) => sum + station.operational, 0);
      return {
        detail: `${operational} / ${total} elevadores operacionais em ${result.stations.length} estações`,
        status: statusFromAvailableCount(operational, total),
      };
    }),
    runCheck("interruptions", "Histórico de interrupções", async () => {
      const result = await getInterruptionSummary();
      return `Atualizado ${String(result.updatedAt || "agora")}`;
    }),
  ]);

  const availableChecks = checks.filter(
    (check) => check.status === "available",
  ).length;

  return {
    status: statusFromAvailableCount(availableChecks, checks.length),
    checkedAt: new Date().toISOString(),
    checks,
    configuration: {
      metroCredentials: Boolean(
        process.env.METRO_API_TOKEN
        || (process.env.METRO_CONSUMER_KEY && process.env.METRO_CONSUMER_SECRET),
      ),
      interruptionHistory: Boolean(
        process.env.SUPABASE_URL
        && (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY),
      ),
    },
  };
}

async function runCheck(
  id: string,
  name: string,
  operation: () => Promise<string | CheckResult>,
): Promise<HealthCheck> {
  const startedAt = process.hrtime.bigint();
  try {
    const result = await operation();
    const metadata: CheckResult = typeof result === "string"
      ? { detail: result, status: "available" }
      : result;
    return {
      id,
      name,
      status: metadata.status,
      latencyMs: elapsedMilliseconds(startedAt),
      detail: metadata.detail,
      ...("lineChecks" in metadata && metadata.lineChecks ? { lineChecks: metadata.lineChecks } : {}),
    };
  } catch (error) {
    const httpError = error as Partial<HttpError>;
    return {
      id,
      name,
      status: "unavailable",
      latencyMs: elapsedMilliseconds(startedAt),
      detail: safeErrorMessage(httpError),
      statusCode: Number(httpError.status) || null,
    };
  }
}

function elapsedMilliseconds(startedAt: bigint): number {
  return Math.round(Number(process.hrtime.bigint() - startedAt) / 1_000_000);
}

function safeErrorMessage(error: Partial<HttpError>): string {
  if (error.status === 401 || error.status === 403) {
    return "A fonte recusou as credenciais configuradas.";
  }

  const payload = asRecord(error.payload);
  if (error.status === 503 && payload?.error === "missing_credentials") {
    return "As credenciais do Metro não estão configuradas.";
  }
  if (error.status === 503 && payload?.error === "missing_supabase_config") {
    return "A ligação ao histórico não está configurada.";
  }
  if (error.status === 504) {
    return "A fonte excedeu o tempo limite.";
  }

  return "Não foi possível obter uma resposta válida da fonte.";
}

function lineStatus(value: string): HealthStatus {
  if (!value) {
    return "unavailable";
  }

  return normalizeText(value) === "ok" ? "available" : "degraded";
}

function statusFromAvailableCount(
  available: number,
  total: number,
): HealthStatus {
  if (total > 0 && available === total) {
    return "available";
  }

  return available > 0 ? "degraded" : "unavailable";
}
