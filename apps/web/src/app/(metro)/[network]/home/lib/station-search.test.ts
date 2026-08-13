import { describe, expect, it } from "vitest";
import {
  filterStations,
  findStationByExactSearch,
  resolveStationSearch,
  suggestStationMatches,
} from "@/app/(metro)/[network]/home/lib/station-search";
import { findNearestStation } from "@/app/(metro)/[network]/home/lib/nearest-station";
import { getNetworkById } from "@/app/lib/metro/config";

describe("pesquisa de estações", () => {
  const network = getNetworkById("lisbon");

  it("encontra uma estação por nome completo ou código exato", () => {
    expect(findStationByExactSearch("aeroporto", network)?.code).toBe("AP");
    expect(findStationByExactSearch("CA", network)?.name).toBe("Carnide");
    expect(findStationByExactSearch("Campo", network)).toBeUndefined();
    expect(findStationByExactSearch("Campo Grande", network)?.code).toBe("CG");
  });

  it("filtra nomes sem depender de acentos ou maiúsculas", () => {
    const results = filterStations("marques", network);

    expect(results.some((station) => station.code === "MP")).toBe(true);
  });

  it("seleciona a primeira sugestão ao submeter uma pesquisa parcial", () => {
    expect(resolveStationSearch("marques", network)?.code).toBe("MP");
    expect(resolveStationSearch("  aeroporto  ", network)?.code).toBe("AP");
    expect(resolveStationSearch("sem correspondência", network)).toBeUndefined();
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
