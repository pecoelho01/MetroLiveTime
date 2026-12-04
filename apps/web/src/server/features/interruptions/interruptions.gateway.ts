import { asRecord, createHttpError } from "@/server/http";
import {
  callSupabaseRpc,
  type SupabaseRpcDependencies,
} from "@/server/shared/supabase/supabase-rpc.client";

const SUMMARY_RPC = "get_metro_interruption_summary";

function missingInterruptionHistoryConfigurationError() {
  return createHttpError(
    "O histórico global de interrupções ainda não está configurado.",
    503,
    { error: "missing_supabase_config" },
  );
}

export async function fetchInterruptionSummaryPayload(
  dependencies: SupabaseRpcDependencies = {},
): Promise<unknown> {
  const response = await callSupabaseRpc({
    rpcName: SUMMARY_RPC,
    body: {},
    missingConfigurationError: missingInterruptionHistoryConfigurationError,
    ...dependencies,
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
  return payload;
}
