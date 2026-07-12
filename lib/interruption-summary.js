const { createHttpError, requestText } = require("./http-client");

const SUMMARY_RPC = "get_metro_interruption_summary";

function supabaseConfiguration(environment = process.env) {
  const url = String(environment.SUPABASE_URL || "").replace(/\/$/, "");
  const key = environment.SUPABASE_SECRET_KEY || environment.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw createHttpError(
      "O histórico global de interrupções ainda não está configurado.",
      503,
      { error: "missing_supabase_config" },
    );
  }

  return { key, url };
}

async function getInterruptionSummary({ environment = process.env, request = requestText } = {}) {
  const { key, url } = supabaseConfiguration(environment);
  const response = await request(`${url}/rest/v1/rpc/${SUMMARY_RPC}`, {
    method: "POST",
    headers: {
      accept: "application/json",
      apikey: key,
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: "{}",
  });

  let payload;
  try {
    payload = response.text ? JSON.parse(response.text) : null;
  } catch {
    throw createHttpError("O Supabase devolveu uma resposta inválida.", 502);
  }

  if (!response.ok) {
    throw createHttpError(
      payload?.message || `Supabase indisponível: HTTP ${response.status}`,
      response.status || 502,
      payload,
    );
  }

  const row = Array.isArray(payload) ? payload[0] : payload;
  if (!row || typeof row !== "object") {
    throw createHttpError("O resumo de interrupções está vazio.", 502);
  }

  return {
    last24Hours: safeCount(row.last_24_hours),
    last7Days: safeCount(row.last_7_days),
    last30Days: safeCount(row.last_30_days),
    lines: normalizeLineBreakdown(row.line_breakdown),
    updatedAt: row.updated_at || null,
  };
}

function normalizeLineBreakdown(value) {
  const source = value && typeof value === "object" ? value : {};
  return ["Azul", "Amarela", "Verde", "Vermelha"].reduce((lines, line) => {
    const counts = source[line] || {};
    lines[line] = {
      last24Hours: safeCount(counts.last_24_hours),
      last7Days: safeCount(counts.last_7_days),
      last30Days: safeCount(counts.last_30_days),
    };
    return lines;
  }, {});
}

function safeCount(value) {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
}

module.exports = {
  getInterruptionSummary,
  normalizeLineBreakdown,
  safeCount,
  supabaseConfiguration,
};
