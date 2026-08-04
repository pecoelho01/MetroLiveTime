import { describe, expect, it } from "vitest";
import {
  createDepartureGroups,
  expectedDepartureGroupCount,
  liveMapTrainId,
} from "@/app/(metro)/[network]/lib/departures";
import { getNetworkById } from "@/app/lib/metro/config";

describe("partidas", () => {
  it("mantém o sentido operacional da linha Amarela", () => {
    const network = getNetworkById("lisbon");
    const station = network.stations.find((item) => item.code === "MP")!;
    const groups = createDepartureGroups({
      resposta: [{
        stop_id: "MP",
        cais: "M28O",
        comboio: "1B",
        tempoChegada1: 89,
        destino: "45",
      }],
    }, station, network);

    const liveGroup = groups.find((group) => group.source === "live")!;
    expect(liveGroup.line).toBe("Amarela");
    expect(liveGroup.destination).toBe("Campo Grande");
    expect(liveGroup.trains[0].directionDestinationCode).toBe("OD");
    expect(liveMapTrainId(liveGroup.trains[0], station, network)).toBe("Amarela|toward-start|OD|1B");
  });

  it("não cria um sentido impossível numa estação terminal", () => {
    for (const networkId of ["lisbon", "porto"] as const) {
      const network = getNetworkById(networkId);
      for (const [line, route] of Object.entries(network.lineRoutes)) {
        const firstStation = network.stations.find((station) => station.code === route[0])!;
        const groups = createDepartureGroups([], firstStation, network);
        const lineGroups = groups.filter((group) => group.line === line);
        expect(lineGroups).toHaveLength(1);
      }
    }
  });

  it("calcula os cartões necessários sem reservar sentidos impossíveis", () => {
    const network = getNetworkById("lisbon");
    const aeroporto = network.stations.find(
      (station) => station.name === "Aeroporto",
    )!;
    const alameda = network.stations.find(
      (station) => station.name === "Alameda",
    )!;

    expect(expectedDepartureGroupCount(aeroporto, network)).toBe(1);
    expect(expectedDepartureGroupCount(alameda, network)).toBe(4);
  });
});
