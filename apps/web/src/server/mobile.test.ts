import { describe, expect, it } from "vitest";
import { getNetworkById } from "@/app/lib/metro/config";
import {
  createMobileDepartureGroups,
  createMobileLisbonStatus,
  getPublicNetworkCatalog,
  getStationByCode,
  isValidLisbonStatusPayload,
} from "@/server/mobile";

describe("mobile API mappers", () => {
  it("expõe as redes sem configuração interna", () => {
    const catalog = getPublicNetworkCatalog();

    expect(catalog).toHaveLength(2);
    expect(catalog.map((network) => network.slug)).toEqual(["lisboa", "porto"]);
    expect(catalog[0]).not.toHaveProperty("lineHeadwayMinutes");
    expect(catalog[1].dataMode).toBe("estimated");
  });

  it("encontra códigos de estação sem distinguir maiúsculas", () => {
    const network = getNetworkById("lisbon");

    expect(getStationByCode(network, " ap ")?.name).toBe("Aeroporto");
    expect(getStationByCode(network, "inexistente")).toBeNull();
  });

  it("remove identificadores internos das partidas normalizadas", () => {
    const network = getNetworkById("lisbon");
    const station = getStationByCode(network, "AP");
    expect(station).not.toBeNull();

    const groups = createMobileDepartureGroups(
      {
        resposta: [{
          stop_id: "AP",
          linha: "Vermelha",
          destino: "SS",
          tempoChegada1: 90,
          comboio: "vehicle-secret",
        }],
      },
      station!,
      network,
      new Date("2026-08-09T12:00:00+01:00"),
    );

    expect(groups[0].trains[0]).toMatchObject({ wait: "1m 30s", seconds: 90 });
    expect(groups[0].trains[0]).not.toHaveProperty("vehicleId");
  });

  it("rejeita respostas incompletas do estado de Lisboa", () => {
    expect(isValidLisbonStatusPayload(null)).toBe(false);
    expect(isValidLisbonStatusPayload({ resposta: { azul: "Ok" } })).toBe(false);
    expect(isValidLisbonStatusPayload({
      resposta: {
        azul: "Ok",
        amarela: "Ok",
        verde: "Ok",
        vermelha: "Ok",
      },
    })).toBe(true);
  });

  it("normaliza estados operacionais e interrupções", () => {
    const lines = createMobileLisbonStatus({
      resposta: {
        azul: "Ok",
        amarela: "Circulação condicionada",
        verde: "Circulação interrompida por avaria",
        vermelha: "Ok",
      },
    });

    expect(lines[0]).toMatchObject({ line: "Azul", state: "operational" });
    expect(lines[1]).toMatchObject({ line: "Amarela", state: "delayed" });
    expect(lines[2]).toMatchObject({ line: "Verde", state: "interrupted" });
  });

  it("considera mensagens de resolução operacionais", () => {
    const lines = createMobileLisbonStatus({
      resposta: {
        azul: "Linha Azul: reabriu",
        amarela: "Circulação restabelecida",
        verde: "Linha Verde: serviço encerrado",
        vermelha: "Informação temporária",
      },
    });

    expect(lines[0]).toMatchObject({
      line: "Azul",
      state: "operational",
      label: "Operacional",
      reason: "",
    });
    expect(lines[1]).toMatchObject({ line: "Amarela", state: "operational" });
    expect(lines[2]).toMatchObject({ line: "Verde", state: "unknown" });
    expect(lines[3]).toMatchObject({ line: "Vermelha", state: "unknown" });
  });
});
