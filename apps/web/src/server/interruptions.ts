import {
  asRecord,
  createHttpError,
  requestText,
  type ExternalRequestOptions,
} from "@/server/http";

const SUMMARY_RPC = "get_metro_interruption_summary";

type RequestFunction = (
  url: string,
  options?: ExternalRequestOptions,
) => ReturnType<typeof requestText>;

export function supabaseConfiguration(environment: NodeJS.ProcessEnv = process.env) {
  const url = String(environment.SUPABASE_URL || "").replace(/\/$/, "");
  const key = (
    environment.SUPABASE_SECRET_KEY
    || environment.SUPABASE_SERVICE_ROLE_KEY
  );
  if (!url || !key) {
    throw createHttpError(
      "O histórico global de interrupções ainda não está configurado.",
      503,
      { error: "missing_supabase_config" },
    );
  }
  return { key, url };
}

export async function getInterruptionSummary({
  environment = process.env,
  request = requestText,
}: {
  environment?: NodeJS.ProcessEnv;
  request?: RequestFunction;
} = {}) {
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

  let payload: unknown;
  try {
    payload = response.text ? JSON.parse(response.text) : null;
  } catch {
    throw createHttpError("O Supabase devolveu uma resposta inválida.", 502);
  }
  const payloadRecord = asRecord(payload);
  if (!response.ok) {
    const message = (
      payloadRecord?.message
      || `Supabase indisponível: HTTP ${response.status}`
    );
    throw createHttpError(
      String(message),
      response.status || 502,
      payload,
    );
  }

  const row = asRecord(Array.isArray(payload) ? payload[0] : payload);
  if (!row) {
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

export function normalizeLineBreakdown(value: unknown) {
  const source = asRecord(value) || {};
  return ["Azul", "Amarela", "Verde", "Vermelha"].reduce<Record<string, {
    last24Hours: number;
    last7Days: number;
    last30Days: number;
  }>>((lines, line) => {
    const counts = asRecord(source[line]) || {};
    lines[line] = {
      last24Hours: safeCount(counts.last_24_hours),
      last7Days: safeCount(counts.last_7_days),
      last30Days: safeCount(counts.last_30_days),
    };
    return lines;
  }, {});
}

export function safeCount(value: unknown): number {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
}
