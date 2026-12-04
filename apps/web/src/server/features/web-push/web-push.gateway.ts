import { createHttpError } from "@/server/http";
import {
  callSupabaseRpc,
  type SupabaseRpcDependencies,
} from "@/server/shared/supabase/supabase-rpc.client";

export async function callWebPushRpc(
  rpcName: string,
  body: Record<string, unknown>,
  dependencies: SupabaseRpcDependencies,
): Promise<void> {
  const response = await callSupabaseRpc({
    rpcName,
    body,
    missingConfigurationError: missingWebPushConfigurationError,
    ...dependencies,
  });
  if (!response.ok) {
    throw createHttpError("Não foi possível atualizar as notificações.", 502, {
      error: "web_push_preferences_unavailable",
      message: "Não foi possível atualizar as notificações.",
    });
  }
}

function missingWebPushConfigurationError() {
  return createHttpError("O serviço de notificações ainda não está configurado.", 503, {
    error: "missing_web_push_config",
    message: "O serviço de notificações ainda não está configurado.",
  });
}
