import { requestText, type ExternalRequestOptions, type TextResponse } from "@/server/http";

const SUPABASE_RPC_TIMEOUT_MS = 10_000;

export type SupabaseRequestFunction = (
  url: string,
  options?: ExternalRequestOptions,
) => Promise<TextResponse>;

export interface SupabaseRpcDependencies {
  environment?: NodeJS.ProcessEnv;
  request?: SupabaseRequestFunction;
}

interface SupabaseRpcCall extends SupabaseRpcDependencies {
  rpcName: string;
  body: Record<string, unknown>;
  missingConfigurationError: () => Error;
}

export function readSupabaseConfiguration(environment: NodeJS.ProcessEnv) {
  const url = String(environment.SUPABASE_URL || "").replace(/\/$/, "");
  const key = environment.SUPABASE_SECRET_KEY || environment.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return null;
  }
  return { key, url };
}

export async function callSupabaseRpc({
  rpcName,
  body,
  missingConfigurationError,
  environment = process.env,
  request = requestText,
}: SupabaseRpcCall): Promise<TextResponse> {
  const configuration = readSupabaseConfiguration(environment);
  if (!configuration) {
    throw missingConfigurationError();
  }
  const { key, url } = configuration;
  return request(`${url}/rest/v1/rpc/${rpcName}`, {
    method: "POST",
    headers: {
      accept: "application/json",
      apikey: key,
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
    timeout: SUPABASE_RPC_TIMEOUT_MS,
  });
}
