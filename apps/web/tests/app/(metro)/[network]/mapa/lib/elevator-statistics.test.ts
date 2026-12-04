import { describe, expect, it } from "vitest";
import { parseElevatorStatistics } from "@/app/(metro)/[network]/mapa/lib/elevator-statistics";

describe("estatística dos elevadores no mapa", () => {
  it("soma os elevadores de todas as estações e arredonda a percentagem", () => {
    expect(parseElevatorStatistics({
      stations: [
        { operational: 3, total: 4 },
        { operational: 2, total: 3 },
      ],
    })).toEqual({
      operational: 5,
      total: 7,
      percentage: 71,
    });
  });

  it.each([
    undefined,
    {},
    { stations: [] },
    { stations: [{ operational: 2, total: 1 }] },
    { stations: [{ operational: "1", total: 1 }] },
  ])("rejeita uma resposta sem totais válidos", (payload) => {
    expect(() => parseElevatorStatistics(payload)).toThrow();
  });
});
