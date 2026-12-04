import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("limite de pedidos externos", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("bloqueia pedidos acima do limite até terminar a janela", async () => {
    const { consumeRequestLimit } = await import("@/server/request-rate-limit");
    const scope = `test-${crypto.randomUUID()}`;

    expect(consumeRequestLimit(scope, "client", 2, 60_000, 1_000).allowed)
      .toBe(true);
    expect(consumeRequestLimit(scope, "client", 2, 60_000, 1_100).allowed)
      .toBe(true);
    expect(consumeRequestLimit(scope, "client", 2, 60_000, 1_200))
      .toEqual({ allowed: false, retryAfter: 60 });
    expect(consumeRequestLimit(scope, "client", 2, 60_000, 61_000).allowed)
      .toBe(true);
  });

  it("preserva contadores ativos e permite outro scope do mesmo cliente", async () => {
    const { consumeRequestLimit } = await import("@/server/request-rate-limit");
    const now = 1_000;

    for (let clientIndex = 0; clientIndex < 1_000; clientIndex += 1) {
      expect(consumeRequestLimit(
        "capacity",
        `client-${clientIndex}`,
        1,
        60_000,
        now,
      ).allowed).toBe(true);
    }

    expect(consumeRequestLimit("capacity", "new-client", 1, 60_000, now))
      .toEqual({ allowed: false, retryAfter: 60 });
    expect(consumeRequestLimit("capacity", "client-0", 1, 60_000, now))
      .toEqual({ allowed: false, retryAfter: 60 });
    expect(consumeRequestLimit("details", "client-0", 1, 60_000, now))
      .toEqual({ allowed: true, retryAfter: 0 });
    expect(consumeRequestLimit("details", "new-client", 1, 60_000, now))
      .toEqual({ allowed: false, retryAfter: 60 });
    expect(consumeRequestLimit("capacity", "new-client", 1, 60_000, 61_000).allowed)
      .toBe(true);
  });

  it("ignora headers de IP não confiáveis fora da Vercel", async () => {
    const { requestClientIdentifier } = await import("@/server/request-rate-limit");
    const request = new Request("https://metrolivetime.pt/api/places", {
      headers: {
        "x-forwarded-for": "203.0.113.10",
        "x-real-ip": "203.0.113.11",
        "x-vercel-forwarded-for": "203.0.113.12",
      },
    });

    expect(requestClientIdentifier(request)).toBe("unknown");
  });

  it("usa o header de IP explicitamente configurado em self-hosting", async () => {
    vi.stubEnv("RATE_LIMIT_TRUSTED_IP_HEADER", "x-real-ip");
    const { requestClientIdentifier } = await import("@/server/request-rate-limit");
    const request = new Request("https://metrolivetime.pt/api/places", {
      headers: {
        "x-forwarded-for": "198.51.100.20",
        "x-real-ip": "203.0.113.30",
      },
    });

    expect(requestClientIdentifier(request)).toBe("203.0.113.30");
  });

  it("ignora nomes de header configurados com formato inválido", async () => {
    vi.stubEnv("RATE_LIMIT_TRUSTED_IP_HEADER", "x-real-ip, x-forwarded-for");
    const { requestClientIdentifier } = await import("@/server/request-rate-limit");
    const request = new Request("https://metrolivetime.pt/api/places", {
      headers: { "x-real-ip": "203.0.113.30" },
    });

    expect(requestClientIdentifier(request)).toBe("unknown");
  });

  it("usa o header protegido pela Vercel", async () => {
    vi.stubEnv("VERCEL", "1");
    const { requestClientIdentifier } = await import("@/server/request-rate-limit");
    const request = new Request("https://metrolivetime.pt/api/places", {
      headers: {
        "x-forwarded-for": "198.51.100.20",
        "x-vercel-forwarded-for": "203.0.113.20",
      },
    });

    expect(requestClientIdentifier(request)).toBe("203.0.113.20");
  });

  it("não permite contornar o limite do PIN com x-forwarded-for forjado", async () => {
    const {
      clientAttemptState,
      recordFailedAttempt,
    } = await import("@/server/features/admin/admin-auth.service");
    const firstRequest = new Request(
      "https://metrolivetime.pt/api/admin-auth",
      { headers: { "x-forwarded-for": "198.51.100.10" } },
    );
    const secondRequest = new Request(
      "https://metrolivetime.pt/api/admin-auth",
      { headers: { "x-forwarded-for": "203.0.113.20" } },
    );
    const now = 1_000;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      recordFailedAttempt(firstRequest, now);
    }

    expect(clientAttemptState(secondRequest, now)).toMatchObject({
      remaining: 0,
      retryAfter: 900,
    });
  });
});
