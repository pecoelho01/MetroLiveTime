import { normalizeText } from "@/lib/text";
import { getInterruptionSummary } from "@/server/interruptions";
import { asRecord, createHttpError, type HttpError } from "@/server/http";
import {
  getElevatorStatus,
  getResolvedWaiting,
  getStatus,
  isWaitingPayload,
} from "@/server/metro-lisboa";

type CheckStatus = "available" | "degraded" | "unavailable";

interface HealthCheck {
  id: string;
  name: string;
  status: CheckStatus;
  latencyMs: number;
  detail: string;
  statusCode?: number | null;
  lineChecks?: Array<Record<string, unknown>>;
}

const LINES = ["Azul", "Amarela", "Verde", "Vermelha"];

export async function getAdminHealth() {
  const checks = await Promise.all([
    runCheck("line-status", "Estado das linhas", async () => {
      const result = asRecord(await getStatus());
      const response = asRecord(result?.resposta);
      if (!response) throw createHttpError("Resposta inválida.", 502);
      const lineChecks = LINES.map((name) => {
        const value = String(response[name.toLowerCase()] || "").trim();
        return {
          name,
          received: Boolean(value),
          status: normalizeText(value) === "ok" ? "available" : value ? "degraded" : "unavailable",
          detail: normalizeText(value) === "ok" ? "Operacional" : value || "Sem informação",
        };
      });
      const received = lineChecks.filter((line) => line.received).length;
      return {
        detail: `${received} / ${LINES.length} linhas com estado atualizado`,
        status: received === LINES.length ? "available" as const : received ? "degraded" as const : "unavailable" as const,
        lineChecks,
      };
    }),
    runCheck("waiting-times", "Tempos em tempo real", async () => {
      const result = await getResolvedWaiting("ALL");
      if (!isWaitingPayload(result)) throw createHttpError("Resposta inválida.", 502);
      return `${result.resposta.length} registos recebidos`;
    }),
    runCheck("elevators", "Elevadores", async () => {
      const result = await getElevatorStatus();
      const total = result.stations.reduce((sum, station) => sum + station.total, 0);
      const operational = result.stations.reduce((sum, station) => sum + station.operational, 0);
      return {
        detail: `${operational} / ${total} elevadores operacionais em ${result.stations.length} estações`,
        status: total > 0 && operational === total ? "available" as const : operational ? "degraded" as const : "unavailable" as const,
      };
    }),
    runCheck("interruptions", "Histórico de interrupções", async () => {
      const result = await getInterruptionSummary();
      return `Atualizado ${String(result.updatedAt || "agora")}`;
    }),
  ]);

  const available = checks.filter((check) => check.status === "available").length;
  return {
    status: available === checks.length ? "available" : available > 0 ? "degraded" : "unavailable",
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
  operation: () => Promise<string | {
    detail: string;
    status: CheckStatus;
    lineChecks?: Array<Record<string, unknown>>;
  }>,
): Promise<HealthCheck> {
  const startedAt = process.hrtime.bigint();
  try {
    const result = await operation();
    const metadata = typeof result === "string" ? { detail: result, status: "available" as const } : result;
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
  if (error.status === 401 || error.status === 403) return "A fonte recusou as credenciais configuradas.";
  const payload = asRecord(error.payload);
  if (error.status === 503 && payload?.error === "missing_credentials") return "As credenciais do Metro não estão configuradas.";
  if (error.status === 503 && payload?.error === "missing_supabase_config") return "A ligação ao histórico não está configurada.";
  if (error.status === 504) return "A fonte excedeu o tempo limite.";
  return "Não foi possível obter uma resposta válida da fonte.";
}
