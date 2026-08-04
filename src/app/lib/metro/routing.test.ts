import { describe, expect, it } from "vitest";
import { getNetworkById, getNetworkBySlug } from "@/app/lib/metro/config";
import { stationFromSlug, stationSlug } from "@/app/lib/metro/routing";

describe("rotas das redes", () => {
  it("resolve apenas redes suportadas", () => {
    expect(getNetworkBySlug("lisboa")?.id).toBe("lisbon");
    expect(getNetworkBySlug("porto")?.id).toBe("porto");
    expect(getNetworkBySlug("invalida")).toBeNull();
  });

  it("converte uma estação para slug e volta a encontrá-la", () => {
    const network = getNetworkById("lisbon");
    const station = network.stations.find((item) => item.code === "BC")!;
    const slug = stationSlug(station, network);
    expect(slug).toBe("baixa-chiado");
    expect(stationFromSlug(slug, network)?.code).toBe("BC");
  });
});
