import { describe, expect, it } from "vitest";
import {
  filterStations,
  findStationByExactSearch,
  suggestStationMatches,
} from "@/features/stations/station-search";
import { findNearestStation } from "@/features/stations/nearest-station";
import { getNetworkById } from "@/networks/config";

describe("pesquisa de estações", () => {
  const network = getNetworkById("lisbon");

  it("encontra uma estação pelo nome ou pelo código", () => {
    expect(findStationByExactSearch("aeroporto", network)?.code).toBe("AP");
    expect(findStationByExactSearch("ap", network)?.name).toBe("Aeroporto");
  });

  it("filtra nomes sem depender de acentos ou maiúsculas", () => {
    const results = filterStations("marques", network);

    expect(results.some((station) => station.code === "MP")).toBe(true);
  });

  it("limita sugestões e não duplica a lista completa sem pesquisa", () => {
    expect(suggestStationMatches("", network)).toEqual([]);
    expect(suggestStationMatches("a", network)).toHaveLength(8);
    expect(suggestStationMatches("a", network, 3)).toHaveLength(3);
  });

  it("encontra a estação mais próxima de uma coordenada", () => {
    const airportCoordinates = network.coordinates.AP;
    const nearest = findNearestStation(airportCoordinates, network);

    expect(nearest?.station.code).toBe("AP");
    expect(nearest?.distance).toBe(0);
  });
});
