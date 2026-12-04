import { describe, expect, it, vi } from "vitest";
import {
  callSupabaseRpc,
  readSupabaseConfiguration,
} from "@/server/shared/supabase/supabase-rpc.client";

const okResponse = { ok: true, status: 200, text: "" };

describe("cliente RPC partilhado do Supabase", () => {
  it("envia o RPC com a chave de serviço nos cabeçalhos", async () => {
    const request = vi.fn().mockResolvedValue(okResponse);

    await callSupabaseRpc({
      rpcName: "rpc_de_teste",
      body: { a: 1 },
      missingConfigurationError: () => new Error("sem configuração"),
      environment: {
        NODE_ENV: "test",
        SUPABASE_URL: "https://project.supabase.co/",
        SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
      },
      request,
    });

    expect(request).toHaveBeenCalledWith(
      "https://project.supabase.co/rest/v1/rpc/rpc_de_teste",
      {
        method: "POST",
        headers: {
          accept: "application/json",
          apikey: "service-role-key",
          authorization: "Bearer service-role-key",
          "content-type": "application/json",
        },
        body: "{\"a\":1}",
        timeout: 10_000,
      },
    );
  });

  it("prefere SUPABASE_SECRET_KEY quando as duas chaves existem", () => {
    expect(readSupabaseConfiguration({
      NODE_ENV: "test",
      SUPABASE_URL: "https://project.supabase.co",
      SUPABASE_SECRET_KEY: "secret-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
    })).toEqual({ url: "https://project.supabase.co", key: "secret-key" });
  });

  it.each([
    ["sem URL", { NODE_ENV: "test", SUPABASE_SECRET_KEY: "secret-key" }],
    ["sem chave", { NODE_ENV: "test", SUPABASE_URL: "https://project.supabase.co" }],
  ] as const)("lança o erro de configuração da feature %s, sem fazer o pedido", async (_label, environment) => {
    const request = vi.fn();
    const configurationError = new Error("feature sem configuração");

    await expect(callSupabaseRpc({
      rpcName: "rpc_de_teste",
      body: {},
      missingConfigurationError: () => configurationError,
      environment,
      request,
    })).rejects.toBe(configurationError);
    expect(request).not.toHaveBeenCalled();
  });
});
