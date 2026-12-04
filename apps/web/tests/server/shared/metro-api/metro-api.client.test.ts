import https from "node:https";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchJson } from "@/server/http";
import { MetroApiClient } from "@/server/shared/metro-api/metro-api.client";

vi.mock("@/server/http", async (importOriginal) => {
  const originalModule = await importOriginal<typeof import("@/server/http")>();

  return {
    ...originalModule,
    fetchJson: vi.fn(),
  };
});

const fetchJsonMock = vi.mocked(fetchJson);
const originalMetroApiToken = process.env.METRO_API_TOKEN;
const originalMetroConsumerKey = process.env.METRO_CONSUMER_KEY;
const originalMetroConsumerSecret = process.env.METRO_CONSUMER_SECRET;

describe("cliente da API do Metro", () => {
  beforeEach(() => {
    fetchJsonMock.mockReset();
    delete process.env.METRO_API_TOKEN;
    process.env.METRO_CONSUMER_KEY = "consumer-key";
    process.env.METRO_CONSUMER_SECRET = "consumer-secret";
  });

  afterEach(() => {
    restoreEnvironmentVariable("METRO_API_TOKEN", originalMetroApiToken);
    restoreEnvironmentVariable("METRO_CONSUMER_KEY", originalMetroConsumerKey);
    restoreEnvironmentVariable(
      "METRO_CONSUMER_SECRET",
      originalMetroConsumerSecret,
    );
  });

  it("desativa a validação TLS apenas nos pedidos à API do Metro", async () => {
    fetchJsonMock
      .mockResolvedValueOnce({ access_token: "access-token", expires_in: 3_600 })
      .mockResolvedValueOnce({ resposta: [] });
    const client = new MetroApiClient();

    await expect(client.get("tempoEspera/Estacao/OD")).resolves.toEqual({
      resposta: [],
    });

    const tokenOptions = fetchJsonMock.mock.calls[0]?.[1];
    const waitingOptions = fetchJsonMock.mock.calls[1]?.[1];
    const metroAgent = tokenOptions?.agent as https.Agent & {
      options: https.AgentOptions;
    };
    expect(tokenOptions?.agent).toBeInstanceOf(https.Agent);
    expect(waitingOptions?.agent).toBe(metroAgent);
    expect(metroAgent.options.rejectUnauthorized).toBe(false);
    expect(metroAgent).not.toBe(https.globalAgent);
    expect(https.globalAgent.options.rejectUnauthorized).not.toBe(false);
  });
});

function restoreEnvironmentVariable(name: string, value: string | undefined) {
  if (value === undefined) {
    delete process.env[name];
    return;
  }

  process.env[name] = value;
}
