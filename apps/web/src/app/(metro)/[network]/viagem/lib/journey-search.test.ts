import { afterEach, describe, expect, it, vi } from "vitest";
import {
  resolvePlacePrediction,
  searchPlacePredictions,
} from "@/app/(metro)/[network]/viagem/lib/journey-search";
import { resolveDestination } from "@/app/(metro)/[network]/viagem/lib/journey-service";
import { getNetworkById } from "@/app/lib/metro/config";

const sessionToken = "123e4567-e89b-42d3-a456-426614174000";

describe("pesquisa Google de destinos", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("transforma uma previsão selecionada num destino com coordenadas", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json([{
        placeId: "ChIJ-valid-place-id",
        name: "ISCTE",
        address: "Avenida das Forças Armadas, Lisboa",
        placeType: "university",
      }]))
      .mockResolvedValueOnce(Response.json({
        placeId: "ChIJ-valid-place-id",
        address: "Avenida das Forças Armadas, Lisboa",
        placeType: "university",
        latitude: 38.7486,
        longitude: -9.154,
      }));
    vi.stubGlobal("fetch", fetchMock);
    const network = getNetworkById("lisbon");

    const [suggestion] = await searchPlacePredictions(
      "ISCTE",
      network,
      sessionToken,
    );
    const destination = await resolvePlacePrediction(
      suggestion,
      sessionToken,
      network,
    );
    const journeyDestination = await resolveDestination(
      "ISCTE",
      destination,
      network,
    );

    expect(destination).toEqual({
      type: "place",
      label: "ISCTE",
      name: "ISCTE",
      secondaryLabel: "Avenida das Forças Armadas, Lisboa",
      placeType: "university",
      source: "google",
      placeId: "ChIJ-valid-place-id",
      coordinates: [38.7486, -9.154],
    });
    expect(journeyDestination).toBe(destination);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/places/details",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          placeId: "ChIJ-valid-place-id",
          sessionToken,
          network: "lisbon",
        }),
      }),
    );
  });

  it("expõe uma falha ao confirmar os detalhes do destino", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json(
      { error: "invalid_places_response" },
      { status: 502 },
    ));
    vi.stubGlobal("fetch", fetchMock);
    const network = getNetworkById("lisbon");

    await expect(resolvePlacePrediction(
      {
        type: "place",
        label: "ISCTE",
        name: "ISCTE",
        secondaryLabel: "Lisboa",
        placeType: "university",
        source: "google",
        placeId: "ChIJ-valid-place-id",
      },
      sessionToken,
      network,
    )).rejects.toMatchObject({ code: "places_unavailable" });
  });
});
