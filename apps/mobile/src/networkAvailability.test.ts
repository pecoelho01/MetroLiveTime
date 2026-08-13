import { describe, expect, it } from "vitest";
import { isNetworkAvailable } from "./networkAvailability";

describe("disponibilidade das redes mobile", () => {
  it("mantém Lisboa disponível e bloqueia temporariamente o Porto", () => {
    expect(isNetworkAvailable("lisboa")).toBe(true);
    expect(isNetworkAvailable("porto")).toBe(false);
    expect(isNetworkAvailable(undefined)).toBe(false);
  });
});
