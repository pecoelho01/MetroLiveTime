import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolvePlacePrediction } from "@/app/(metro)/[network]/viagem/lib/journey-search";
import type { DestinationSuggestion } from "@/app/(metro)/[network]/viagem/lib/types";
import { confirmRemoteDestination } from "@/app/(metro)/[network]/viagem/ui/JourneyPlanner";
import { getNetworkById } from "@/app/lib/metro/config";

vi.mock("@/app/(metro)/[network]/viagem/lib/journey-search", async (importOriginal) => {
  const actual = await importOriginal<
    typeof import("@/app/(metro)/[network]/viagem/lib/journey-search")
  >();
  return {
    ...actual,
    resolvePlacePrediction: vi.fn(),
  };
});

const resolvePlacePredictionMock = vi.mocked(resolvePlacePrediction);
const suggestion: DestinationSuggestion = {
  type: "place",
  label: "ISCTE",
  name: "ISCTE",
  secondaryLabel: "Lisboa",
  placeType: "university",
  source: "google",
  placeId: "ChIJ-valid-place-id",
};
const sessionToken = "123e4567-e89b-42d3-a456-426614174000";

describe("confirmação de um destino Google", () => {
  beforeEach(() => {
    resolvePlacePredictionMock.mockReset();
  });

  it("atualiza a seleção apenas depois de confirmar os detalhes", async () => {
    const resolvedDestination = {
      ...suggestion,
      coordinates: [38.7486, -9.154] as [number, number],
    };
    resolvePlacePredictionMock.mockResolvedValue(resolvedDestination);
    const onConfirmed = vi.fn();

    await confirmRemoteDestination(
      suggestion,
      sessionToken,
      getNetworkById("lisbon"),
      onConfirmed,
    );

    expect(onConfirmed).toHaveBeenCalledWith(resolvedDestination);
  });

  it("preserva a seleção disponível quando os detalhes falham", async () => {
    resolvePlacePredictionMock.mockRejectedValue(new Error("timeout"));
    const onConfirmed = vi.fn();

    await expect(confirmRemoteDestination(
      suggestion,
      sessionToken,
      getNetworkById("lisbon"),
      onConfirmed,
    )).rejects.toThrow("timeout");
    expect(onConfirmed).not.toHaveBeenCalled();
  });
});
