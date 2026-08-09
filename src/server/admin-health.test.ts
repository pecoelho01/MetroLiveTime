import { describe, expect, it } from "vitest";
import { summarizeRealtimeStations } from "@/server/admin-health";

describe("diagnóstico dos tempos em tempo real", () => {
  it("conta uma estação uma única vez em cada linha a que pertence", () => {
    const lineChecks = summarizeRealtimeStations([
      { stop_id: "AM", tempoChegada1: 30 },
      { stop_id: "am", tempoChegada1: 80 },
      { stop_id: "MP", tempoChegada1: 45 },
      { stop_id: "desconhecida", tempoChegada1: 20 },
    ]);

    expect(lineChecks).toEqual([
      {
        name: "Azul",
        status: "available",
        detail: "1 / 18 estações",
      },
      {
        name: "Amarela",
        status: "available",
        detail: "1 / 13 estações",
      },
      {
        name: "Verde",
        status: "available",
        detail: "1 / 13 estações",
      },
      {
        name: "Vermelha",
        status: "available",
        detail: "1 / 12 estações",
      },
    ]);
  });

  it("assinala todas as linhas como indisponíveis sem estações conhecidas", () => {
    const lineChecks = summarizeRealtimeStations([]);

    expect(lineChecks).toHaveLength(4);
    expect(lineChecks.every((line) => line.status === "unavailable")).toBe(true);
    expect(lineChecks.map((line) => line.detail)).toEqual([
      "0 / 18 estações",
      "0 / 13 estações",
      "0 / 13 estações",
      "0 / 12 estações",
    ]);
  });
});
