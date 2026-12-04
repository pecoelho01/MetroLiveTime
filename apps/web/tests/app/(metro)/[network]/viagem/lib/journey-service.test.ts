import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createJourney,
  resolveDestination,
} from "@/app/(metro)/[network]/viagem/lib/journey-service";
import {
  createStationSuggestion,
  findStation,
} from "@/app/(metro)/[network]/viagem/lib/journey-search";
import { getNetworkById } from "@/app/lib/metro/config";

describe("resolução local do planeador de viagens", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("resolve a estação de origem ignorando espaços exteriores", () => {
    const network = getNetworkById("lisbon");

    expect(findStation("  odÍVELAS  ", network)?.name).toBe("Odivelas");
  });

  it("resolve o destino de Lisboa localmente sem chamar a geocodificação", async () => {
    const network = getNetworkById("lisbon");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const destination = await resolveDestination("  ODIVELAS  ", null, network);

    expect(destination).toMatchObject({
      type: "station",
      label: "Odivelas",
      stationCode: "OD",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("resolve o destino do Porto localmente sem chamar a geocodificação", async () => {
    const network = getNetworkById("porto");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const destination = await resolveDestination("  MERCADO  ", null, network);

    expect(destination).toMatchObject({
      type: "station",
      label: "Mercado",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("mantém a sugestão selecionada quando só diferem os espaços exteriores", async () => {
    const network = getNetworkById("lisbon");
    const station = network.stations.find(({ code }) => code === "OD")!;
    const selection = createStationSuggestion(station, network)!;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const destination = await resolveDestination(
      "  odÍVELAS  ",
      selection,
      network,
    );

    expect(destination).toBe(selection);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("exige a seleção de um local remoto antes de calcular a viagem", async () => {
    const network = getNetworkById("lisbon");

    await expect(resolveDestination("ISCTE", null, network)).rejects.toMatchObject({
      code: "destination_not_selected",
    });
  });

  it("usa a localidade Google para escolher a interface de transporte", async () => {
    const network = getNetworkById("lisbon");
    const origin = network.stations.find(({ code }) => code === "SA")!;
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("[]")));

    const journey = await createJourney(
      origin,
      {
        type: "place",
        label: "Palácio Nacional da Pena",
        name: "Palácio Nacional da Pena",
        secondaryLabel: "Sintra, Portugal",
        placeType: "tourist_attraction",
        source: "google",
        placeId: "ChIJ-valid-place-id",
        coordinates: [38.7876, -9.3906],
      },
      network,
    );

    expect(journey.destination.code).toBe("RB");
    expect(journey.fullTransitOnly).not.toBe(true);
  });
});
