import { describe, expect, it } from "vitest";
import {
  overallHealthStatus,
  summarizeRealtimeStations,
} from "@/server/features/admin/admin-health.service";

describe("estado global do diagnóstico", () => {
  it("apresenta o estado mais grave dos serviços", () => {
    expect(overallHealthStatus([
      { status: "available" },
      { status: "degraded" },
      { status: "unavailable" },
    ])).toBe("unavailable");
  });

  it("fica condicionado quando não existem serviços indisponíveis", () => {
    expect(overallHealthStatus([
      { status: "available" },
      { status: "degraded" },
    ])).toBe("degraded");
  });

  it("inclui as perturbações operacionais no estado global", () => {
    expect(overallHealthStatus([{
      status: "available",
      lineChecks: [{
        name: "Verde",
        status: "degraded",
        detail: "Circulação interrompida",
      }],
    }])).toBe("degraded");
  });

  it("não considera saudável um diagnóstico sem serviços", () => {
    expect(overallHealthStatus([])).toBe("unavailable");
  });
});

describe("diagnóstico dos tempos em tempo real", () => {
  const now = new Date("2026-08-09T09:01:30Z");

  it("conta apenas previsões válidas, atuais e da linha correta", () => {
    const summary = summarizeRealtimeStations([
      {
        stop_id: "AM",
        hora: "20260809005219",
        comboio: "34C",
        tempoChegada1: "--",
        destino: "54",
      },
      {
        stop_id: "AM",
        hora: "20260809100124",
        comboio: "3D",
        tempoChegada1: 237,
        destino: "60",
      },
      {
        stop_id: "MP",
        hora: "20260809100125",
        comboio: "5B",
        tempoChegada1: 129,
        destino: "43",
      },
      {
        stop_id: "MP",
        hora: "20260809100125",
        comboio: "6B",
        tempoChegada1: "286",
        destino: "48",
      },
      {
        stop_id: "desconhecida",
        hora: "20260809100125",
        comboio: "1C",
        tempoChegada1: 20,
        destino: "50",
      },
    ], now);

    expect(summary.stationCount).toBe(2);
    expect(summary.lineChecks).toEqual([
      {
        name: "Azul",
        status: "unavailable",
        detail: "0 / 18 estações",
      },
      {
        name: "Amarela",
        status: "available",
        detail: "1 / 13 estações",
      },
      {
        name: "Verde",
        status: "unavailable",
        detail: "0 / 13 estações",
      },
      {
        name: "Vermelha",
        status: "available",
        detail: "1 / 12 estações",
      },
    ]);
  });

  it("ignora previsões numéricas com um timestamp desatualizado", () => {
    const summary = summarizeRealtimeStations([{
      stop_id: "TE",
      hora: "20260809005218",
      comboio: "31C",
      tempoChegada1: 90,
      destino: "50",
    }], now);

    expect(summary.stationCount).toBe(0);
    expect(summary.lineChecks).toHaveLength(4);
    expect(summary.lineChecks.every((line) => (
      line.status === "unavailable"
    ))).toBe(true);
    expect(summary.lineChecks.map((line) => line.detail)).toEqual([
      "0 / 18 estações",
      "0 / 13 estações",
      "0 / 13 estações",
      "0 / 12 estações",
    ]);
  });

  it("usa o destino quando o identificador do comboio não indica a linha", () => {
    const summary = summarizeRealtimeStations([{
      stop_id: "TE",
      hora: "20260809100125",
      tempoChegada1: 90,
      destino: "54",
    }], now);

    expect(summary.stationCount).toBe(1);
    expect(summary.lineChecks.find((line) => line.name === "Verde")).toEqual({
      name: "Verde",
      status: "available",
      detail: "1 / 13 estações",
    });
  });
});
