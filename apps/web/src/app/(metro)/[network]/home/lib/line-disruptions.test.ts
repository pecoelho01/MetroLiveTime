import { describe, expect, it } from "vitest";
import {
  getLineDisruptionDescription,
  getLineDisruptions,
} from "@/app/(metro)/[network]/home/lib/line-disruptions";
import { getNetworkById } from "@/app/lib/metro/config";

describe("perturbações apresentadas no seletor de estação", () => {
  it("devolve apenas as linhas com perturbações numa rede em tempo real", () => {
    const disruptions = getLineDisruptions(getNetworkById("lisbon"), [
      { line: "Azul", value: "OK" },
      { line: "Amarela", value: "Circulação condicionada" },
      { line: "Verde", value: "Circulação interrompida" },
      { line: "Vermelha", value: "OK" },
    ]);

    expect(disruptions).toEqual([
      { line: "Amarela", value: "Circulação condicionada" },
      { line: "Verde", value: "Circulação interrompida" },
    ]);
  });

  it("não apresenta estimativas do Porto como perturbações", () => {
    const disruptions = getLineDisruptions(getNetworkById("porto"), [
      { line: "A", value: "Estimado" },
    ]);

    expect(disruptions).toEqual([]);
  });

  it("apresenta o motivo concreto em vez do estado genérico", () => {
    expect(getLineDisruptionDescription(
      "Circulação interrompida devido a avaria de material circulante",
    )).toBe("Circulação interrompida devido a avaria de material circulante");
  });

  it("mantém um estado genérico quando a API não fornece um motivo", () => {
    expect(getLineDisruptionDescription("Circulação interrompida"))
      .toBe("Circulação interrompida");
  });
});
