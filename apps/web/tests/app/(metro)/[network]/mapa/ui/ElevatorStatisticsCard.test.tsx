// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ElevatorStatisticsCard } from "@/app/(metro)/[network]/mapa/ui/ElevatorStatisticsCard";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("card de estatísticas dos elevadores", () => {
  it("apresenta o total de elevadores operacionais e a percentagem", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      stations: [
        { operational: 3, total: 4 },
        { operational: 2, total: 2 },
      ],
    })));

    render(<ElevatorStatisticsCard />);

    expect(screen.getByText("–/–")).toBeTruthy();
    expect(await screen.findByText("5/6")).toBeTruthy();
    expect(screen.getByText("83%")).toBeTruthy();
  });

  it("indica quando o estado não está disponível", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, {
      status: 503,
    })));

    render(<ElevatorStatisticsCard />);

    expect(await screen.findByText("Estado indisponível")).toBeTruthy();
    expect(screen.getByText("–/–")).toBeTruthy();
  });
});
