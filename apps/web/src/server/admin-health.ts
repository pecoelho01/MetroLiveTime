import type {
  HealthCheck,
  HealthLineCheck,
  HealthStatus,
} from "@/app/admin/status/lib/types";
import { getNetworkById } from "@/app/lib/metro/config";
import {
  destinationLineOptions,
  destinationLines,
} from "@/app/lib/metro/lisbon/data";
import { normalizeText } from "@/app/lib/text";
import { elevatorsService } from "@/server/features/elevators/elevators.service";
import { lineStatusService } from "@/server/features/line-status/line-status.service";
import {
  isWaitingPayload,
  stationsService,
} from "@/server/features/stations/stations.service";
import { getInterruptionSummary } from "@/server/interruptions";
import { asRecord, createHttpError, type HttpError } from "@/server/http";

const LISBON_NETWORK = getNetworkById("lisbon");
const REALTIME_MAX_AGE_MS = 5 * 60_000;
// Os identificadores operacionais terminam na letra da respetiva linha.
const LINE_BY_TRAIN_SUFFIX: Record<string, string> = {
  A: "Azul",
  B: "Amarela",
  C: "Verde",
  D: "Vermelha",
};
const LISBON_LINE_ALIASES: Record<string, string> = {
  am: "Amarela",
  amarela: "Amarela",
  az: "Azul",
  azul: "Azul",
  vd: "Verde",
  vr: "Verde",
  verde: "Verde",
  vm: "Vermelha",
  vermelha: "Vermelha",
};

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
      const lineChecks = LISBON_NETWORK.statusLines.map((name) => {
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
        detail: `${received} / ${LISBON_NETWORK.statusLines.length} linhas com estado atualizado`,
        status: statusFromAvailableCount(
          received,
          LISBON_NETWORK.statusLines.length,
        ),
        lineChecks,
      };
    }),
    runCheck("waiting-times", "Tempos em tempo real", async () => {
      const result = await stationsService.getDepartures("ALL");
      if (!isWaitingPayload(result)) throw createHttpError("Resposta inválida.", 502);
      const realtimeSummary = summarizeRealtimeStations(result.resposta);
      const availableLines = realtimeSummary.lineChecks.filter(
        (line) => line.status === "available",
      ).length;

      return {
        detail: `${realtimeSummary.stationCount} estações com tempos em tempo real`,
        status: statusFromAvailableCount(
          availableLines,
          realtimeSummary.lineChecks.length,
        ),
        lineChecks: realtimeSummary.lineChecks,
      };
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

  return {
    status: overallHealthStatus(checks),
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

export function overallHealthStatus(
  checks: Array<Pick<HealthCheck, "status" | "lineChecks">>,
): HealthStatus {
  const statuses = checks.flatMap((check) => [
    check.status,
    ...(check.lineChecks?.map((line) => line.status) ?? []),
  ]);

  if (statuses.includes("unavailable")) {
    return "unavailable";
  }

  if (statuses.includes("degraded")) {
    return "degraded";
  }

  return checks.length > 0 ? "available" : "unavailable";
}

export function summarizeRealtimeStations(
  records: Array<Record<string, unknown>>,
  now = new Date(),
): { stationCount: number; lineChecks: HealthLineCheck[] } {
  const stationCodesByLine = realtimeStationCodesByLine(records, now);
  const allStationCodes = new Set(
    [...stationCodesByLine.values()].flatMap((stationCodes) => (
      [...stationCodes]
    )),
  );

  const lineChecks: HealthLineCheck[] = LISBON_NETWORK.statusLines.map((lineName) => {
    const stationsOnLine = LISBON_NETWORK.stations.filter(
      (station) => station.lines.includes(lineName),
    );
    const stationsWithRealtime = stationCodesByLine.get(lineName)?.size ?? 0;

    return {
      name: lineName,
      status: stationsWithRealtime > 0 ? "available" : "unavailable",
      detail: `${stationsWithRealtime} / ${stationsOnLine.length} estações`,
    };
  });

  return {
    stationCount: allStationCodes.size,
    lineChecks,
  };
}

function realtimeStationCodesByLine(
  records: Array<Record<string, unknown>>,
  now: Date,
): Map<string, Set<string>> {
  const stationByCode = new Map(
    LISBON_NETWORK.stations.map((station) => [station.code, station]),
  );
  const stationCodesByLine = new Map(
    LISBON_NETWORK.statusLines.map((lineName) => [lineName, new Set<string>()]),
  );

  for (const record of records) {
    const stationCode = stationCodeFromRecord(record);
    const station = stationByCode.get(stationCode);
    if (!station || !hasFreshTimestamp(record, now)) {
      continue;
    }

    for (const prediction of realtimePredictions(record)) {
      if (!isValidArrival(prediction.arrival)) {
        continue;
      }

      const lineName = lineFromPrediction(
        record,
        prediction.destination,
        prediction.trainId,
        station.lines,
      );
      if (lineName) {
        stationCodesByLine.get(lineName)?.add(stationCode);
      }
    }
  }

  return stationCodesByLine;
}

function stationCodeFromRecord(record: Record<string, unknown>): string {
  return String(record.stop_id || "").trim().toUpperCase();
}

function hasFreshTimestamp(
  record: Record<string, unknown>,
  now: Date,
): boolean {
  const timestamp = String(record.hora || "");
  if (!/^\d{14}$/.test(timestamp)) {
    return false;
  }

  const timestampMilliseconds = Date.UTC(
    Number(timestamp.slice(0, 4)),
    Number(timestamp.slice(4, 6)) - 1,
    Number(timestamp.slice(6, 8)),
    Number(timestamp.slice(8, 10)),
    Number(timestamp.slice(10, 12)),
    Number(timestamp.slice(12, 14)),
  );
  const lisbonNow = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Lisbon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const nowPart = (type: Intl.DateTimeFormatPartTypes) => Number(
    lisbonNow.find((part) => part.type === type)?.value,
  );
  const lisbonNowMilliseconds = Date.UTC(
    nowPart("year"),
    nowPart("month") - 1,
    nowPart("day"),
    nowPart("hour"),
    nowPart("minute"),
    nowPart("second"),
  );

  return Math.abs(lisbonNowMilliseconds - timestampMilliseconds)
    <= REALTIME_MAX_AGE_MS;
}

function realtimePredictions(record: Record<string, unknown>) {
  return [
    {
      arrival: record.tempoChegada1,
      destination: record.destino1 ?? record.destino,
      trainId: record.comboio,
    },
    {
      arrival: record.tempoChegada2,
      destination: record.destino2 ?? record.destino,
      trainId: record.comboio2,
    },
    {
      arrival: record.tempoChegada3,
      destination: record.destino3 ?? record.destino,
      trainId: record.comboio3,
    },
  ];
}

function isValidArrival(value: unknown): boolean {
  if (
    value == null
    || (typeof value !== "number" && typeof value !== "string")
    || (typeof value === "string" && value.trim() === "")
  ) {
    return false;
  }

  return Number.isFinite(Number(value));
}

function lineFromPrediction(
  record: Record<string, unknown>,
  destination: unknown,
  trainId: unknown,
  stationLines: string[],
): string {
  const explicitLine = normalizedLineName(record.linha ?? record.line);
  if (explicitLine && stationLines.includes(explicitLine)) {
    return explicitLine;
  }

  const trainSuffix = String(trainId || "").trim().toUpperCase().at(-1) || "";
  const trainLine = LINE_BY_TRAIN_SUFFIX[trainSuffix];
  if (trainLine && stationLines.includes(trainLine)) {
    return trainLine;
  }

  const destinationCode = String(destination || "").trim();
  const lineOptions = (
    destinationLineOptions as unknown as Record<string, string[]>
  )[destinationCode];
  if (lineOptions) {
    const matchingLines = lineOptions.filter((lineName) => (
      stationLines.includes(lineName)
    ));
    return matchingLines.length === 1 ? matchingLines[0] : "";
  }

  const destinationLine = (
    destinationLines as Record<string, string>
  )[destinationCode];
  return stationLines.includes(destinationLine) ? destinationLine : "";
}

function normalizedLineName(value: unknown): string {
  const normalizedValue = normalizeText(String(value || ""));
  return LISBON_LINE_ALIASES[normalizedValue] || "";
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
