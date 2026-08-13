import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchJson } from "@/server/http";
import {
  autocompleteGooglePlaces,
  getGooglePlaceDetails,
} from "@/server/google-places";

vi.mock("@/server/http", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/http")>();
  return {
    ...actual,
    fetchJson: vi.fn(),
  };
});

const fetchJsonMock = vi.mocked(fetchJson);
const environment: NodeJS.ProcessEnv = {
  ...process.env,
  GOOGLE_MAPS_API_KEY: "test-api-key",
};
const sessionToken = "123e4567-e89b-42d3-a456-426614174000";

describe("Google Places", () => {
  beforeEach(() => {
    fetchJsonMock.mockReset();
  });

  it("restringe o autocomplete à rede e devolve apenas previsões válidas", async () => {
    fetchJsonMock.mockResolvedValue({
      suggestions: [
        {
          placePrediction: {
            placeId: "ChIJ-valid-place-id",
            structuredFormat: {
              mainText: { text: "ISCTE" },
              secondaryText: { text: "Avenida das Forças Armadas, Lisboa" },
            },
            types: ["university", "point_of_interest"],
          },
        },
        { placePrediction: { placeId: "inválido", structuredFormat: {} } },
      ],
    });

    await expect(autocompleteGooglePlaces(
      "ISCTE",
      sessionToken,
      "lisbon",
      environment,
    )).resolves.toEqual([{
      placeId: "ChIJ-valid-place-id",
      name: "ISCTE",
      address: "Avenida das Forças Armadas, Lisboa",
      placeType: "university",
    }]);

    const [url, options] = fetchJsonMock.mock.calls[0];
    expect(url).toBe("https://places.googleapis.com/v1/places:autocomplete");
    expect(options?.headers).toMatchObject({
      "x-goog-api-key": "test-api-key",
    });
    expect(JSON.parse(options?.body || "{}")).toMatchObject({
      input: "ISCTE",
      includedRegionCodes: ["pt"],
      sessionToken,
      locationRestriction: {
        rectangle: {
          low: { latitude: 38.35, longitude: -9.60 },
          high: { latitude: 39.05, longitude: -8.65 },
        },
      },
    });
  });

  it("pede apenas campos Essentials ao confirmar o destino", async () => {
    fetchJsonMock.mockResolvedValue({
      id: "ChIJ-valid-place-id",
      formattedAddress: "Avenida das Forças Armadas, Lisboa",
      location: { latitude: 38.7486, longitude: -9.154 },
      types: ["university", "point_of_interest"],
    });

    await expect(getGooglePlaceDetails(
      "ChIJ-valid-place-id",
      sessionToken,
      "lisbon",
      environment,
    )).resolves.toEqual({
      placeId: "ChIJ-valid-place-id",
      address: "Avenida das Forças Armadas, Lisboa",
      latitude: 38.7486,
      longitude: -9.154,
      placeType: "university",
    });

    const [, options] = fetchJsonMock.mock.calls[0];
    expect(options?.headers?.["x-goog-fieldmask"]).toBe(
      "id,formattedAddress,location,types",
    );
    expect(options?.headers?.["x-goog-fieldmask"]).not.toContain("displayName");
    expect(options?.headers?.["x-goog-fieldmask"]).not.toContain("primaryType");
  });

  it("falha explicitamente quando a chave não está configurada", async () => {
    await expect(autocompleteGooglePlaces(
      "ISCTE",
      sessionToken,
      "lisbon",
      { ...process.env, GOOGLE_MAPS_API_KEY: "" },
    )).rejects.toMatchObject({
      status: 503,
      payload: { error: "places_not_configured" },
    });
    expect(fetchJsonMock).not.toHaveBeenCalled();
  });

  it("rejeita respostas de detalhes sem coordenadas", async () => {
    fetchJsonMock.mockResolvedValue({
      id: "ChIJ-valid-place-id",
      formattedAddress: "Lisboa",
    });

    await expect(getGooglePlaceDetails(
      "ChIJ-valid-place-id",
      sessionToken,
      "lisbon",
      environment,
    )).rejects.toMatchObject({
      status: 502,
      payload: { error: "invalid_places_response" },
    });
  });

  it("rejeita detalhes de um local fora da rede escolhida", async () => {
    fetchJsonMock.mockResolvedValue({
      id: "ChIJ-valid-place-id",
      formattedAddress: "Porto",
      location: { latitude: 41.1579, longitude: -8.6291 },
      types: ["point_of_interest"],
    });

    await expect(getGooglePlaceDetails(
      "ChIJ-valid-place-id",
      sessionToken,
      "lisbon",
      environment,
    )).rejects.toMatchObject({
      status: 422,
      payload: { error: "place_outside_network" },
    });
  });
});
