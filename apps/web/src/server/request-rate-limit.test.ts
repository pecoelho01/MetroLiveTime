import { beforeEach, describe, expect, it, vi } from "vitest";

describe("limite de pedidos externos", () => {
  beforeEach(() => {
    vi.resetModules();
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
});
