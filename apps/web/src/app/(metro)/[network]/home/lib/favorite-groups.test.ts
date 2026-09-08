import { describe, expect, it } from "vitest";
import { migrateFavoriteGroups, parseFavoriteGroups } from "./favorite-groups";
import type { NetworkConfig } from "@/app/lib/metro/types";

const network = {
  stations: [{ code: "A", name: "A", lines: [] }, { code: "B", name: "B", lines: [] }],
} as unknown as NetworkConfig;

describe("favorite groups", () => {
  it("migrates the flat favorite format without losing valid stations", () => {
    expect(migrateFavoriteGroups(null, ["A", "unknown", "A"], network).groups).toEqual([{
      id: "my-favorites", name: "Os meus favoritos", stationCodes: ["A"],
    }]);
  });

  it("allows the same station in several groups and removes invalid codes", () => {
    const document = parseFavoriteGroups({ version: 1, groups: [
      { id: "home", name: "Casa", stationCodes: ["A", "B"] },
      { id: "work", name: "Trabalho", stationCodes: ["A", "C"] },
    ] }, network);
    expect(document?.groups.map((group) => group.stationCodes)).toEqual([["A", "B"], ["A"]]);
  });

  it("preserves standalone favorites in the grouped format", () => {
    const document = parseFavoriteGroups({ version: 1, groups: [], ungroupedStationCodes: ["B"] }, network);
    expect(document?.ungroupedStationCodes).toEqual(["B"]);
  });

  it("keeps directions only for standalone favorites", () => {
    const document = parseFavoriteGroups({
      version: 1,
      groups: [],
      ungroupedStationCodes: ["B"],
      ungroupedStationDirections: { A: "Amarela toward-start", B: "Verde toward-end" },
    }, network);

    expect(document?.ungroupedStationDirections).toEqual({
      B: "Verde toward-end",
    });
  });

  it("preserves the selected direction for a station", () => {
    const document = parseFavoriteGroups({ version: 1, groups: [{
      id: "home", name: "Casa", stationCodes: ["A"], stationDirections: { A: "Vermelha-Aeroporto" },
    }], ungroupedStationCodes: [], ungroupedStationDirections: {} }, network);
    expect(document?.groups[0].stationDirections).toEqual({ A: "Vermelha-Aeroporto" });
  });
});
