const { getInterruptionSummary } = require("./interruption-summary");
const { getElevatorStatus, getResolvedWaiting, getStatus } = require("./metro-api");

const WAITING_LINES = ["Azul", "Amarela", "Verde", "Vermelha"];
const DESTINATION_LINE_OPTIONS = {
  33: ["Azul"], 34: ["Azul"], 35: ["Azul"], 36: ["Azul"], 37: ["Azul"],
  38: ["Azul", "Vermelha"], 39: ["Azul"], 40: ["Azul", "Verde"], 41: ["Azul"],
  42: ["Azul"], 43: ["Amarela"], 44: ["Amarela"], 45: ["Amarela", "Verde"],
  46: ["Amarela"], 48: ["Amarela"], 50: ["Verde"], 51: ["Verde"],
  52: ["Verde", "Vermelha"], 53: ["Verde"], 54: ["Verde"], 56: ["Vermelha"],
  57: ["Vermelha"], 59: ["Vermelha"], 60: ["Vermelha"],
};
const LINE_ROUTES = {
  Azul: ["RB", "AS", "AF", "PO", "CA", "CM", "AH", "LA", "JZ", "PE", "SS", "MP", "PA", "AV", "RE", "BC", "TP", "SP"],
  Amarela: ["OD", "SR", "AX", "LU", "QC", "CG", "CU", "EC", "CP", "SA", "PI", "MP", "RA"],
  Verde: ["TE", "CG", "AL", "RM", "AE", "AM", "AR", "AN", "IN", "MM", "RO", "BC", "CS"],
  Vermelha: ["AP", "EN", "MO", "OR", "CR", "OS", "CH", "OL", "BV", "AM", "SA", "SS"],
};

async function getAdminHealth() {
  const checks = await Promise.all([
    runCheck("line-status", "Estado das linhas", async () => {
      const result = await getStatus();
      if (!result?.resposta || typeof result.resposta !== "object") throw invalidResponseError();
      const lineChecks = summarizeNetworkLines(result.resposta);
      const receivedLines = lineChecks.filter((line) => line.received).length;
      return {
        detail: `${receivedLines} / ${WAITING_LINES.length} linhas com estado atualizado (${percentage(receivedLines, WAITING_LINES.length)}%)`,
        status: receivedLines === WAITING_LINES.length
          ? "available"
          : receivedLines ? "degraded" : "unavailable",
        lineChecks,
      };
    }),
    runCheck("waiting-times", "Tempos em tempo real", async () => {
      const result = await getResolvedWaiting("ALL");
      if (!Array.isArray(result?.resposta)) throw invalidResponseError();
      const lineChecks = summarizeWaitingLines(result.resposta);
      const availableLines = lineChecks.filter((line) => line.status === "available").length;
      const predictions = lineChecks.reduce((total, line) => total + line.predictions, 0);
      const totalPredictions = lineChecks.reduce((total, line) => total + line.totalPredictions, 0);
      return {
        detail: `${predictions} / ${totalPredictions} previsões válidas (${percentage(predictions, totalPredictions)}%)`,
        status: availableLines === WAITING_LINES.length
          ? "available"
          : availableLines ? "degraded" : "unavailable",
        lineChecks,
      };
    }),
    runCheck("elevators", "Elevadores", async () => {
      const result = await getElevatorStatus();
      if (!Array.isArray(result?.stations)) throw invalidResponseError();
      return elevatorSummary(result.stations);
    }),
    runCheck("interruptions", "Histórico de interrupções", async () => {
      const result = await getInterruptionSummary();
      if (!result || typeof result.last24Hours !== "number") throw invalidResponseError();
      return `Atualizado ${formatTimestamp(result.updatedAt)}`;
    }),
  ]);

  const available = checks.filter((check) => check.status === "available").length;
  return {
    status: available === checks.length ? "available" : available ? "degraded" : "unavailable",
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

function summarizeNetworkLines(status) {
  return WAITING_LINES.map((name) => {
    const value = status?.[name.toLowerCase()];
    const raw = String(value || "").trim();
    const normalized = normalizeText(raw);
    const operational = normalized === "ok";
    const interrupted = /interromp|interrup|suspend|parad|sem circul|encerr|fora de servico/.test(normalized);

    return {
      name,
      received: Boolean(raw),
      status: operational ? "available" : interrupted || !raw ? "unavailable" : "degraded",
      detail: operational ? "Operacional" : raw || "Sem informação",
    };
  });
}

function elevatorSummary(stations) {
  const totals = stations.reduce((summary, station) => ({
    operational: summary.operational + safeCount(station.operational),
    total: summary.total + safeCount(station.total),
  }), { operational: 0, total: 0 });

  return {
    detail: `${totals.operational} / ${totals.total} elevadores operacionais (${percentage(totals.operational, totals.total)}%) em ${stations.length} estações`,
    status: totals.total > 0 && totals.operational === totals.total
      ? "available"
      : totals.operational > 0 ? "degraded" : "unavailable",
  };
}

async function runCheck(id, name, operation) {
  const startedAt = process.hrtime.bigint();
  try {
    const result = await operation();
    const metadata = result && typeof result === "object"
      ? result
      : { detail: result };
    return {
      id,
      name,
      status: metadata.status || "available",
      latencyMs: elapsedMilliseconds(startedAt),
      detail: metadata.detail,
      ...(metadata.lineChecks ? { lineChecks: metadata.lineChecks } : {}),
    };
  } catch (error) {
    return {
      id,
      name,
      status: "unavailable",
      latencyMs: elapsedMilliseconds(startedAt),
      detail: safeErrorMessage(error),
      statusCode: Number(error?.status) || null,
    };
  }
}

function summarizeWaitingLines(records) {
  const totals = Object.fromEntries(WAITING_LINES.map((line) => [line, { valid: 0, total: 0 }]));

  records.forEach((record) => {
    const line = waitingLineForRecord(record);
    if (!line) return;
    const predictions = predictionStats(record);
    totals[line].valid += predictions.valid;
    totals[line].total += predictions.total;
  });

  return WAITING_LINES.map((line) => {
    const { valid, total } = totals[line];
    return {
      name: line,
      status: total > 0 && valid === total ? "available" : valid > 0 ? "degraded" : "unavailable",
      predictions: valid,
      totalPredictions: total,
      percentage: percentage(valid, total),
    };
  });
}

function waitingLineForRecord(record) {
  const explicitLine = normalizeWaitingLine(recordField(record, ["linha", "line"]));
  if (explicitLine) return explicitLine;

  const stationCode = String(recordField(record, ["stopid", "estacao", "station"]) || "").toUpperCase();
  const stationLines = WAITING_LINES.filter((line) => LINE_ROUTES[line].includes(stationCode));
  const destination = String(recordField(record, ["destino", "destination"]) || "");
  const destinationLines = DESTINATION_LINE_OPTIONS[destination] || [];
  const matchingLines = destinationLines.filter((line) => stationLines.includes(line));

  if (matchingLines.length === 1) return matchingLines[0];
  if (destinationLines.length === 1) return destinationLines[0];
  if (stationLines.length === 1) return stationLines[0];
  return null;
}

function normalizeWaitingLine(value) {
  const line = String(value || "").trim().toLowerCase();
  if (["az", "azul", "blue"].includes(line)) return "Azul";
  if (["am", "amarela", "yellow"].includes(line)) return "Amarela";
  if (["vd", "vr", "verde", "green"].includes(line)) return "Verde";
  if (["vm", "vermelha", "red"].includes(line)) return "Vermelha";
  return null;
}

function predictionStats(record) {
  const arrivalFields = Object.entries(record || {}).filter(([key]) => (
    /^tempochegada\d*$/.test(normalizeFieldName(key))
  ));
  if (!arrivalFields.length) return { valid: 1, total: 1 };

  const valid = arrivalFields.filter(([, value]) => (
    value != null && Number.isFinite(Number(value))
  )).length;
  return { valid, total: arrivalFields.length };
}

function recordField(record, names) {
  return Object.entries(record || {}).find(([key]) => names.includes(normalizeFieldName(key)))?.[1];
}

function normalizeFieldName(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
}

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function safeCount(value) {
  const count = Number(value);
  return Number.isFinite(count) && count > 0 ? count : 0;
}

function percentage(value, total) {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return Math.round((Number(value) / total) * 100);
}

function elapsedMilliseconds(startedAt) {
  return Math.round(Number(process.hrtime.bigint() - startedAt) / 1_000_000);
}

function formatTimestamp(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "agora" : date.toISOString();
}

function safeErrorMessage(error) {
  const status = Number(error?.status);
  if (status === 401 || status === 403) return "A fonte recusou as credenciais configuradas.";
  if (status === 503 && error?.payload?.error === "missing_credentials") {
    return "As credenciais do Metro não estão configuradas.";
  }
  if (status === 503 && error?.payload?.error === "missing_supabase_config") {
    return "A ligação ao histórico não está configurada.";
  }
  if (status === 504) return "A fonte excedeu o tempo limite.";
  return "Não foi possível obter uma resposta válida da fonte.";
}

function invalidResponseError() {
  return Object.assign(new Error("Resposta inválida."), { status: 502 });
}

module.exports = {
  getAdminHealth,
  elevatorSummary,
  runCheck,
  safeErrorMessage,
  summarizeNetworkLines,
  summarizeWaitingLines,
  waitingLineForRecord,
};
