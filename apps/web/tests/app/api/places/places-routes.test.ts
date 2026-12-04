import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as autocompletePlaces } from "@/app/api/places/autocomplete/route";
import { POST as getPlaceDetails } from "@/app/api/places/details/route";
import {
  autocompleteGooglePlaces,
  getGooglePlaceDetails,
} from "@/server/features/places/places.service";
import { consumeRequestLimit } from "@/server/request-rate-limit";

vi.mock("@/server/features/places/places.service", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/features/places/places.service")>();
  return {
    ...actual,
    autocompleteGooglePlaces: vi.fn(),
    getGooglePlaceDetails: vi.fn(),
  };
});

vi.mock("@/server/request-rate-limit", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/request-rate-limit")>();
  return {
    ...actual,
    consumeRequestLimit: vi.fn(),
  };
});

const autocompleteGooglePlacesMock = vi.mocked(autocompleteGooglePlaces);
const getGooglePlaceDetailsMock = vi.mocked(getGooglePlaceDetails);
const consumeRequestLimitMock = vi.mocked(consumeRequestLimit);
const sessionToken = "123e4567-e89b-42d3-a456-426614174000";

describe("Route Handlers de Google Places", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    consumeRequestLimitMock.mockReturnValue({ allowed: true, retryAfter: 0 });
  });

  it("devolve previsões de autocomplete", async () => {
    autocompleteGooglePlacesMock.mockResolvedValue([{
      placeId: "ChIJ-valid-place-id",
      name: "ISCTE",
      address: "Lisboa",
      placeType: "university",
    }]);

    const response = await autocompletePlaces(placesRequest(
      "/api/places/autocomplete",
      { query: "ISCTE", network: "lisbon", sessionToken },
    ));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual([expect.objectContaining({
      name: "ISCTE",
    })]);
  });

  it("devolve os detalhes do destino", async () => {
    getGooglePlaceDetailsMock.mockResolvedValue({
      placeId: "ChIJ-valid-place-id",
      address: "Lisboa",
      latitude: 38.7486,
      longitude: -9.154,
      placeType: "university",
    });

    const response = await getPlaceDetails(placesRequest(
      "/api/places/details",
      { placeId: "ChIJ-valid-place-id", network: "lisbon", sessionToken },
    ));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      latitude: 38.7486,
      longitude: -9.154,
    });
  });

  it("rejeita pedidos com origem diferente", async () => {
    const response = await autocompletePlaces(placesRequest(
      "/api/places/autocomplete",
      { query: "ISCTE", network: "lisbon", sessionToken },
      { origin: "https://example.com" },
    ));

    expect(response.status).toBe(403);
    expect(autocompleteGooglePlacesMock).not.toHaveBeenCalled();
  });

  it("rejeita JSON inválido", async () => {
    const response = await autocompletePlaces(new Request(
      "https://metrolivetime.pt/api/places/autocomplete",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://metrolivetime.pt",
        },
        body: "{",
      },
    ));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: "invalid_request",
    });
  });

  it("rejeita uma rede inválida", async () => {
    const response = await getPlaceDetails(placesRequest(
      "/api/places/details",
      { placeId: "ChIJ-valid-place-id", network: "invalid", sessionToken },
    ));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: "invalid_places_network",
    });
  });

  it.each([
    [{}, sessionToken],
    ["ISCTE", [sessionToken]],
  ])("rejeita tipos inválidos no autocomplete", async (query, token) => {
    const response = await autocompletePlaces(placesRequest(
      "/api/places/autocomplete",
      { query, network: "lisbon", sessionToken: token },
    ));

    expect(response.status).toBe(400);
    expect(autocompleteGooglePlacesMock).not.toHaveBeenCalled();
  });

  it("rejeita um placeId não textual", async () => {
    const placeId = ["ChIJ-valid-place-id"];
    const response = await getPlaceDetails(placesRequest(
      "/api/places/details",
      { placeId, network: "lisbon", sessionToken },
    ));

    expect(response.status).toBe(400);
    expect(getGooglePlaceDetailsMock).not.toHaveBeenCalled();
  });

  it.each([
    ["/api/places/autocomplete", autocompletePlaces],
    ["/api/places/details", getPlaceDetails],
  ] as const)("aplica 429 e Retry-After em %s", async (path, handler) => {
    consumeRequestLimitMock.mockReturnValue({ allowed: false, retryAfter: 37 });

    const response = await handler(placesRequest(path, {}));

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("37");
    await expect(response.json()).resolves.toMatchObject({
      error: "places_rate_limited",
    });
  });

  it.each([
    ["autocomplete", autocompletePlaces, autocompleteGooglePlacesMock],
    ["details", getPlaceDetails, getGooglePlaceDetailsMock],
  ] as const)("traduz falhas upstream de %s", async (_name, handler, upstreamMock) => {
    upstreamMock.mockRejectedValue(Object.assign(
      new Error("Serviço indisponível."),
      { status: 503, payload: { error: "places_unavailable" } },
    ));
    const request = _name === "autocomplete"
      ? placesRequest("/api/places/autocomplete", {
        query: "ISCTE",
        network: "lisbon",
        sessionToken,
      })
      : placesRequest("/api/places/details", {
        placeId: "ChIJ-valid-place-id",
        network: "lisbon",
        sessionToken,
      });

    const response = await handler(request);

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      error: "places_unavailable",
    });
  });
});

function placesRequest(
  path: string,
  body: Record<string, unknown>,
  headers: Record<string, string> = {},
): Request {
  return new Request(`https://metrolivetime.pt${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://metrolivetime.pt",
      "x-forwarded-for": crypto.randomUUID(),
      ...headers,
    },
    body: JSON.stringify(body),
  });
}
