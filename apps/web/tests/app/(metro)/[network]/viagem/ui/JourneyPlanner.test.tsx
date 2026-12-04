// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolvePlacePrediction } from "@/app/(metro)/[network]/viagem/lib/journey-search";
import type {
  DestinationSuggestion,
  ResolvedDestinationSuggestion,
} from "@/app/(metro)/[network]/viagem/lib/types";
import {
  confirmRemoteDestination,
  destinationSessionToken,
  JourneyPlanner,
} from "@/app/(metro)/[network]/viagem/ui/JourneyPlanner";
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

afterEach(() => {
  cleanup();
});

describe("seleção do destino", () => {
  it("fecha as sugestões sem deixar um cartão por baixo do campo", async () => {
    render(<JourneyPlanner network={getNetworkById("lisbon")} />);
    const destinationInput = screen.getByLabelText("Para onde vais?");

    fireEvent.change(destinationInput, { target: { value: "Odi" } });
    const suggestionList = await screen.findByRole("listbox", {
      name: "Sugestões de destino",
    });
    const odivelasSuggestion = within(suggestionList).getByRole("option", {
      name: /Odivelas/,
    });
    fireEvent.click(odivelasSuggestion);

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).toBeNull();
    });
    expect(destinationInput).toHaveProperty("value", "Odivelas");
    expect(destinationInput.getAttribute("aria-expanded")).toBe("false");
    expect(destinationInput.getAttribute("aria-activedescendant")).toBeNull();
    expect(screen.queryByText("Estação de metro")).toBeNull();
  });
});

describe("seleção da estação de início", () => {
  it("usa um dropdown com as estações da rede", () => {
    render(<JourneyPlanner network={getNetworkById("lisbon")} />);
    const originSelect = screen.getByLabelText("Estação de início");

    expect(originSelect.tagName).toBe("SELECT");
    expect(screen.getByRole("option", { name: "Escolher estação" }))
      .toHaveProperty("value", "");
    expect(screen.getByRole("option", { name: "Aeroporto" }))
      .toHaveProperty("value", "AP");

    fireEvent.change(originSelect, { target: { value: "AP" } });

    expect(originSelect).toHaveProperty("value", "AP");
  });
});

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
    const confirmation = { inProgress: false };

    await confirmRemoteDestination(
      suggestion,
      sessionToken,
      getNetworkById("lisbon"),
      confirmation,
      onConfirmed,
    );

    expect(onConfirmed).toHaveBeenCalledWith(resolvedDestination);
  });

  it("preserva a seleção disponível quando os detalhes falham", async () => {
    resolvePlacePredictionMock.mockRejectedValue(new Error("timeout"));
    const onConfirmed = vi.fn();
    const confirmation = { inProgress: false };

    await expect(confirmRemoteDestination(
      suggestion,
      sessionToken,
      getNetworkById("lisbon"),
      confirmation,
      onConfirmed,
    )).rejects.toThrow("timeout");
    expect(onConfirmed).not.toHaveBeenCalled();
    expect(confirmation.inProgress).toBe(false);
  });

  it("ignora uma segunda confirmação enquanto a primeira está pendente", async () => {
    let finishResolution:
      ((destination: ResolvedDestinationSuggestion) => void) | undefined;
    resolvePlacePredictionMock.mockImplementation(() => new Promise((resolve) => {
      finishResolution = resolve;
    }));
    const confirmation = { inProgress: false };
    const onConfirmed = vi.fn();

    const firstConfirmation = confirmRemoteDestination(
      suggestion,
      sessionToken,
      getNetworkById("lisbon"),
      confirmation,
      onConfirmed,
    );
    await confirmRemoteDestination(
      suggestion,
      sessionToken,
      getNetworkById("lisbon"),
      confirmation,
      onConfirmed,
    );

    expect(resolvePlacePredictionMock).toHaveBeenCalledTimes(1);
    finishResolution?.({
      ...suggestion,
      coordinates: [38.7486, -9.154],
    });
    await firstConfirmation;
    expect(onConfirmed).toHaveBeenCalledTimes(1);
  });
});

describe("sessão de pesquisa Google", () => {
  it("renova o token depois de abandonar uma pesquisa", () => {
    const createToken = vi.fn()
      .mockReturnValueOnce("first-token")
      .mockReturnValueOnce("second-token");

    const firstToken = destinationSessionToken("", "ISCTE", createToken);
    const retainedToken = destinationSessionToken(
      firstToken,
      "ISCTE Lisboa",
      createToken,
    );
    const clearedToken = destinationSessionToken(
      retainedToken,
      "   ",
      createToken,
    );
    const secondToken = destinationSessionToken(
      clearedToken,
      "NTT Data",
      createToken,
    );

    expect(retainedToken).toBe("first-token");
    expect(clearedToken).toBe("");
    expect(secondToken).toBe("second-token");
    expect(createToken).toHaveBeenCalledTimes(2);
  });
});
