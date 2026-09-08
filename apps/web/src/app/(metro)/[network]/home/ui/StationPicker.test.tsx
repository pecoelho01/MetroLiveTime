// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SaveStationMenu } from "./StationPicker";
import { getNetworkById } from "@/app/lib/metro/config";

const network = getNetworkById("lisbon");
const station = network.stations.find((item) => item.code === "MP")!;
const otherStation = network.stations.find((item) => item.code !== station.code)!;
const departureGroups = [
  {
    directionKey: "Amarela toward-start",
    line: "Amarela",
    destination: "Odivelas",
    source: "live" as const,
    trains: [],
  },
  {
    directionKey: "Amarela toward-end",
    line: "Amarela",
    destination: "Rato",
    source: "estimated" as const,
    trains: [],
  },
];

afterEach(() => cleanup());

describe("SaveStationMenu", () => {
  it("usa o sentido escolhido e mantém IDs únicos quando há dois menus", () => {
    const onSave = vi.fn();
    const onAddGroupAndSave = vi.fn(() => "new-group");
    render(
      <>
        <SaveStationMenu
          station={station}
          isFavorite={false}
          groups={[]}
          onToggle={vi.fn()}
          onSave={onSave}
          departureGroups={departureGroups}
          idPrefix="favorites-card"
          onAddGroupAndSave={onAddGroupAndSave}
        />
        <SaveStationMenu
          station={station}
          isFavorite={false}
          groups={[]}
          onToggle={vi.fn()}
          onSave={onSave}
          departureGroups={departureGroups}
          idPrefix="station-results"
          onAddGroupAndSave={onAddGroupAndSave}
        />
      </>,
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Guardar estação" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Guardar estação" })[1]);
    expect(document.querySelectorAll("#favorites-card-direction-choice")).toHaveLength(1);
    expect(document.querySelectorAll("#station-results-direction-choice")).toHaveLength(1);

    const firstDialog = screen.getAllByRole("dialog")[0];
    const direction = within(firstDialog).getByLabelText("Sentido");
    fireEvent.change(direction, { target: { value: "Amarela toward-end" } });
    expect(within(firstDialog).getByLabelText("Guardar como")).toHaveProperty("value", "");
    expect(within(firstDialog).queryByRole("button", { name: "Só como favorita" })).toBeNull();
    fireEvent.click(within(firstDialog).getByRole("button", { name: "Guardar" }));

    expect(onSave).toHaveBeenCalledWith(station, null, "Amarela toward-end");
  });

  it("reinicia a seleção de sentido quando muda de estação", () => {
    const onSave = vi.fn();
    const view = render(
      <SaveStationMenu
        key={station.code}
        station={station}
        isFavorite={false}
        groups={[]}
        onToggle={vi.fn()}
        onSave={onSave}
        departureGroups={departureGroups}
        idPrefix="station-results"
        onAddGroupAndSave={vi.fn(() => "new-group")}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Guardar/ }));
    fireEvent.change(screen.getByLabelText("Sentido"), { target: { value: "Amarela toward-end" } });
    view.rerender(
      <SaveStationMenu
        key={otherStation.code}
        station={otherStation}
        isFavorite={false}
        groups={[]}
        onToggle={vi.fn()}
        onSave={onSave}
        departureGroups={departureGroups}
        idPrefix="station-results"
        onAddGroupAndSave={vi.fn(() => "new-group")}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Guardar/ }));
    expect(screen.getByLabelText("Sentido")).toHaveProperty("value", "Amarela toward-start");
  });

  it("mantém a remoção do favorito dentro do pop-up", () => {
    const onToggle = vi.fn();
    render(
      <SaveStationMenu
        station={station}
        isFavorite
        groups={[]}
        onToggle={onToggle}
        onSave={vi.fn()}
        departureGroups={departureGroups}
        idPrefix="station-results"
        onAddGroupAndSave={vi.fn(() => "new-group")}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Abrir opções do favorito" }));
    expect(screen.getByRole("button", { name: "Remover dos favoritos" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Remover dos favoritos" }));

    expect(onToggle).toHaveBeenCalledWith(station);
  });

  it("fecha o pop-up sem guardar quando se carrega no X", () => {
    render(
      <SaveStationMenu
        station={station}
        isFavorite={false}
        groups={[]}
        onToggle={vi.fn()}
        onSave={vi.fn()}
        departureGroups={departureGroups}
        idPrefix="station-results"
        onAddGroupAndSave={vi.fn(() => "new-group")}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Guardar estação" });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Fechar pop-up" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });
});
