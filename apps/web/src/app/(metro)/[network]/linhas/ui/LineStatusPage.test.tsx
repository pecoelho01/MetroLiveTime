// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getNetworkById } from "@/app/lib/metro/config";
import { LineStatusPage } from "@/app/(metro)/[network]/linhas/ui/LineStatusPage";
import { useNetworkStatus } from "@/app/(metro)/[network]/ui/NetworkStatusProvider";
import { useInterruptionSummary } from "@/app/(metro)/[network]/linhas/hooks/useInterruptionSummary";

vi.mock("@/app/(metro)/[network]/ui/NetworkStatusProvider", () => ({
  useNetworkStatus: vi.fn(),
}));

vi.mock("@/app/(metro)/[network]/linhas/hooks/useInterruptionSummary", () => ({
  emptyInterruptionMetrics: {
    last24Hours: 0,
    last7Days: 0,
    last30Days: 0,
  },
  useInterruptionSummary: vi.fn(),
}));

const network = getNetworkById("lisbon");

beforeEach(() => {
  vi.mocked(useNetworkStatus).mockReturnValue({
    lines: [
      { line: "Azul", value: "OK" },
      { line: "Amarela", value: "OK" },
      { line: "Verde", value: "OK" },
      { line: "Vermelha", value: "OK" },
    ],
    loading: false,
    error: false,
    refresh: vi.fn(async () => undefined),
  });
  vi.mocked(useInterruptionSummary).mockReturnValue({
    summary: {
      last24Hours: 0,
      last7Days: 0,
      last30Days: 0,
      lines: {
        Azul: { last24Hours: 1, last7Days: 2, last30Days: 3 },
        Amarela: { last24Hours: 4, last7Days: 5, last30Days: 6 },
      },
    },
    loading: false,
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function renderPage() {
  return render(<LineStatusPage network={network} />);
}

describe("LineStatusPage", () => {
  it("começa com todos os cards live fechados", () => {
    renderPage();

    expect(screen.getAllByRole("button", { expanded: false })).toHaveLength(4);
    expect(screen.queryByText("24 h")).toBeNull();
  });

  it("abre um card e apresenta as estatísticas de interrupções", () => {
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: /Linha Azul/ }));

    expect(screen.getByRole("button", { name: /Linha Azul/, expanded: true })).toBeTruthy();
    expect(screen.getByText("24 h")).toBeTruthy();
    expect(screen.getByText("1")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
  });

  it("fecha o card aberto quando outro é aberto", () => {
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: /Linha Azul/ }));
    fireEvent.click(screen.getByRole("button", { name: /Linha Amarela/ }));

    expect(screen.getByRole("button", { name: /Linha Azul/, expanded: false })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Linha Amarela/, expanded: true })).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.queryByText("1")).toBeNull();
  });

  it("fecha o card aberto ao clicar novamente nele", () => {
    renderPage();
    const azulButton = screen.getByRole("button", { name: /Linha Azul/ });

    fireEvent.click(azulButton);
    fireEvent.click(azulButton);

    expect(screen.getByRole("button", { name: /Linha Azul/, expanded: false })).toBeTruthy();
    expect(screen.queryByText("24 h")).toBeNull();
  });
});
