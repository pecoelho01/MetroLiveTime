const assert = require("node:assert/strict");
const test = require("node:test");
const {
  getInterruptionSummary,
  safeCount,
  supabaseConfiguration,
} = require("../lib/interruption-summary");

test("normaliza o resumo global devolvido pelo Supabase", async () => {
  let capturedRequest;
  const summary = await getInterruptionSummary({
    environment: { SUPABASE_URL: "https://example.supabase.co/", SUPABASE_SECRET_KEY: "secret" },
    request: async (url, options) => {
      capturedRequest = { options, url };
      return {
        ok: true,
        status: 200,
        text: JSON.stringify([{
          last_24_hours: 2,
          last_7_days: "5",
          last_30_days: 8,
          line_breakdown: {
            Azul: { last_24_hours: 1, last_7_days: 2, last_30_days: 3 },
          },
          updated_at: "2026-07-11T12:00:00Z",
        }]),
      };
    },
  });

  assert.deepEqual(summary, {
    last24Hours: 2,
    last7Days: 5,
    last30Days: 8,
    lines: {
      Azul: { last24Hours: 1, last7Days: 2, last30Days: 3 },
      Amarela: { last24Hours: 0, last7Days: 0, last30Days: 0 },
      Verde: { last24Hours: 0, last7Days: 0, last30Days: 0 },
      Vermelha: { last24Hours: 0, last7Days: 0, last30Days: 0 },
    },
    updatedAt: "2026-07-11T12:00:00Z",
  });
  assert.equal(capturedRequest.url, "https://example.supabase.co/rest/v1/rpc/get_metro_interruption_summary");
  assert.equal(capturedRequest.options.headers.apikey, "secret");
});

test("recusa iniciar sem configuração privada do Supabase", () => {
  assert.throws(() => supabaseConfiguration({}), {
    status: 503,
    payload: { error: "missing_supabase_config" },
  });
});

test("protege o dashboard de contagens inválidas", () => {
  assert.equal(safeCount("12"), 12);
  assert.equal(safeCount(-4), 0);
  assert.equal(safeCount("inválido"), 0);
});
