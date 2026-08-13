import { describe, expect, it } from "vitest";
import { consumeRequestLimit } from "@/server/request-rate-limit";

describe("limite de pedidos externos", () => {
  it("bloqueia pedidos acima do limite até terminar a janela", () => {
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
});
