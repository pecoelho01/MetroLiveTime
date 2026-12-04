import { describe, expect, it } from "vitest";
import { stationMapQuery } from "@/app/(metro)/[network]/home/lib/station-location";
import { getNetworkById } from "@/app/lib/metro/config";

describe("stationMapQuery", () => {
  it("uses the exact coordinates of a Porto station", () => {
    const network = getNetworkById("porto");
    const station = network.stations.find(({ name }) => name === "Aeroporto");

    expect(station).toBeDefined();
    expect(stationMapQuery(station!, network)).toBe("41.237077%2C-8.669442");
  });

  it("uses the exact coordinates of a Lisbon station", () => {
    const network = getNetworkById("lisbon");
    const station = network.stations.find(({ name }) => name === "Aeroporto");

    expect(station).toBeDefined();
    expect(stationMapQuery(station!, network)).toBe("38.7686%2C-9.1286");
  });

  it("falls back to a network-specific station search without coordinates", () => {
    const network = getNetworkById("porto");
    const station = network.stations[0];

    expect(stationMapQuery(station, { ...network, coordinates: {} })).toBe(
      encodeURIComponent(`Metro do Porto ${station.name}`),
    );
  });
});
