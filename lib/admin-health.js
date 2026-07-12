const { getInterruptionSummary } = require("./interruption-summary");
const { getElevatorStatus, getResolvedWaiting, getStatus } = require("./metro-api");

async function getAdminHealth() {
  const checks = await Promise.all([
    runCheck("line-status", "Estado das linhas", async () => {
      const result = await getStatus();
      if (!result?.resposta || typeof result.resposta !== "object") throw invalidResponseError();
      return `${Object.keys(result.resposta).length} estados recebidos`;
    }),
    runCheck("waiting-times", "Tempos em tempo real", async () => {
      const result = await getResolvedWaiting("ALL");
      if (!Array.isArray(result?.resposta)) throw invalidResponseError();
      return `${result.resposta.length} previsões recebidas`;
    }),
    runCheck("elevators", "Elevadores", async () => {
      const result = await getElevatorStatus();
      if (!Array.isArray(result?.stations)) throw invalidResponseError();
      return `${result.stations.length} estações recebidas`;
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

async function runCheck(id, name, operation) {
  const startedAt = process.hrtime.bigint();
  try {
    const detail = await operation();
    return {
      id,
      name,
      status: "available",
      latencyMs: elapsedMilliseconds(startedAt),
      detail,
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
  runCheck,
  safeErrorMessage,
};
