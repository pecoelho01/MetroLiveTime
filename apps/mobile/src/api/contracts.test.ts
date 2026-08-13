import { describe, expect, it } from "vitest";
import {
  parseDeparturesResponse,
  parseNetworksResponse,
  parseStatusResponse,
} from "./contracts";

describe("mobile API contracts", () => {
  it("valida o catálogo das redes", () => {
    const networks = parseNetworksResponse({
      networks: [{
        id: "lisbon",
        slug: "lisboa",
        label: "Metro de Lisboa",
        shortLabel: "Lisboa",
        dataMode: "live",
        statusLines: ["Azul"],
        stations: [{ code: "AP", name: "Aeroporto", lines: ["Vermelha"] }],
      }],
    });

    expect(networks[0].stations[0].name).toBe("Aeroporto");
  });

  it("rejeita catálogos incompletos", () => {
    expect(() => parseNetworksResponse({ networks: [{ slug: "lisboa" }] })).toThrow(
      "identificador",
    );
  });

  it("valida partidas estimadas e avisos de fallback", () => {
    const departures = parseDeparturesResponse({
      network: "lisboa",
      station: { code: "AP", name: "Aeroporto", lines: ["Vermelha"] },
      source: "estimated",
      warning: "live_unavailable",
      generatedAt: "2026-08-09T12:00:00.000Z",
      groups: [{
        line: "Vermelha",
        destination: "São Sebastião",
        source: "estimated",
        trains: [{
          wait: "3m 00s",
          seconds: 180,
          minutes: null,
          time: null,
          source: "estimated",
        }],
      }],
    });

    expect(departures.warning).toBe("live_unavailable");
    expect(departures.groups[0].trains[0].seconds).toBe(180);
  });

  it("rejeita estados de linha desconhecidos", () => {
    expect(() => parseStatusResponse({
      network: "lisboa",
      availability: "live",
      generatedAt: "2026-08-09T12:00:00.000Z",
      lines: [{ line: "Azul", state: "maybe", label: "?", reason: "" }],
    })).toThrow("estado");
  });

  it("rejeita tempos de espera com tipos incorretos", () => {
    expect(() => parseDeparturesResponse({
      network: "lisboa",
      station: { code: "AP", name: "Aeroporto", lines: ["Vermelha"] },
      source: "live",
      warning: null,
      generatedAt: "2026-08-09T12:00:00.000Z",
      groups: [{
        line: "Vermelha",
        destination: "São Sebastião",
        source: "live",
        trains: [{
          wait: "1m",
          seconds: "60",
          minutes: null,
          time: null,
          source: "live",
        }],
      }],
    })).toThrow("segundos");
  });
});
