/** @vitest-environment jsdom */

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cancelDestinationSearch,
  type DestinationSearchRequest,
  useDestinationSuggestions,
} from "@/app/(metro)/[network]/viagem/hooks/useDestinationSuggestions";
import {
  PlaceSearchError,
  searchPlacePredictions,
} from "@/app/(metro)/[network]/viagem/lib/journey-search";
import type { DestinationSuggestion } from "@/app/(metro)/[network]/viagem/lib/types";
import { getNetworkById } from "@/app/lib/metro/config";

vi.mock("@/app/(metro)/[network]/viagem/lib/journey-search", async (importOriginal) => {
  const actual = await importOriginal<
    typeof import("@/app/(metro)/[network]/viagem/lib/journey-search")
  >();
  return {
    ...actual,
    searchPlacePredictions: vi.fn(),
  };
});

const searchPlacePredictionsMock = vi.mocked(searchPlacePredictions);
const network = getNetworkById("lisbon");
const sessionToken = "123e4567-e89b-42d3-a456-426614174000";
const remoteSuggestion: DestinationSuggestion = {
  type: "place",
  label: "ISCTE",
  name: "ISCTE",
  secondaryLabel: "Lisboa",
  placeType: "university",
  source: "google",
  placeId: "ChIJ-valid-place-id",
};

describe("cancelamento da pesquisa de destinos", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("cancela o debounce e o pedido remoto ao fechar as sugestões", () => {
    const searchStarted = vi.fn();
    const searchRequest: DestinationSearchRequest = {
      controller: new AbortController(),
      timer: setTimeout(searchStarted, 450) as unknown as ReturnType<
        typeof setTimeout
      >,
    };

    cancelDestinationSearch(searchRequest);
    vi.advanceTimersByTime(450);

    expect(searchStarted).not.toHaveBeenCalled();
    expect(searchRequest.timer).toBeNull();
    expect(searchRequest.controller.signal.aborted).toBe(true);
  });

  it("combina sugestões locais e remotas e entra no estado results", async () => {
    searchPlacePredictionsMock.mockResolvedValue([remoteSuggestion]);

    const { result } = renderDestinationSuggestions("Alameda");
    await finishDebounce();

    expect(result.current.status).toBe("results");
    expect(result.current.suggestions.map(({ label }) => label)).toEqual([
      "Alameda",
      "ISCTE",
    ]);
  });

  it("entra no estado empty quando não encontra sugestões", async () => {
    searchPlacePredictionsMock.mockResolvedValue([]);

    const { result } = renderDestinationSuggestions("Destino inexistente");
    await finishDebounce();

    expect(result.current.status).toBe("empty");
    expect(result.current.suggestions).toEqual([]);
  });

  it.each([
    ["places_not_configured", "not-configured"],
    ["places_rate_limited", "rate-limited"],
    ["places_unavailable", "unavailable"],
  ] as const)(
    "traduz o erro %s para o estado %s",
    async (errorCode, expectedStatus) => {
      searchPlacePredictionsMock.mockRejectedValue(
        new PlaceSearchError(errorCode),
      );

      const { result } = renderDestinationSuggestions("ISCTE");
      await finishDebounce();

      expect(result.current.status).toBe(expectedStatus);
    },
  );
});

function renderDestinationSuggestions(query: string) {
  return renderHook(() => (
    useDestinationSuggestions(query, null, network, sessionToken)
  ));
}

async function finishDebounce() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(450);
  });
}
