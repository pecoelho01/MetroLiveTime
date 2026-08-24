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

  it("oculta mensagens de resolução e encerramentos normais do serviço", () => {
    const disruptions = getLineDisruptions(getNetworkById("lisbon"), [
      { line: "Azul", value: "Linha Azul: reabriu" },
      { line: "Amarela", value: "Circulação normalizada" },
      { line: "Verde", value: "Linha Verde: serviço encerrado" },
      { line: "Vermelha", value: "Informação temporária" },
    ]);

    expect(disruptions).toEqual([]);
  });

  it("mantém visíveis atrasos, interrupções e encerramentos de estações", () => {
    const disruptions = getLineDisruptions(getNetworkById("lisbon"), [
      { line: "Azul", value: "Circulação com atrasos" },
      { line: "Amarela", value: "Circulação interrompida" },
      { line: "Verde", value: "A estação Cais do Sodré está encerrada" },
      { line: "Vermelha", value: "Ok" },
    ]);

    expect(disruptions).toHaveLength(3);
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
