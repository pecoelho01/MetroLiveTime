import { describe, expect, it } from "vitest";
import {
  classifyLineStatus,
  formatLineReason,
  formatLineStatus,
  hasLineProblem,
} from "@/app/(metro)/[network]/lib/status-utils";

describe("classificação do estado das linhas", () => {
  it.each([
    " Ok",
    "Normal",
    "Linha Azul: reabriu",
    "Linha Azul: circulação restabelecida",
    "Linha Azul normalizada",
    "Circulação retomada",
    "Circulação normalizada após uma interrupção",
  ])("considera %s um estado operacional", (status) => {
    expect(classifyLineStatus(status)).toBe("operational");
    expect(hasLineProblem(status)).toBe(false);
    expect(formatLineStatus(status)).toBe("Operacional");
    expect(formatLineReason(status)).toBe("");
  });

  it.each([
    "Circulação interrompida devido a avaria",
    "Circulação suspensa",
    "Linha Azul sem circulação",
    "Os comboios não circulam",
    "A circulação só se efetua entre Odivelas e Campo Grande",
  ])("considera %s uma interrupção", (status) => {
    expect(classifyLineStatus(status)).toBe("interrupted");
    expect(hasLineProblem(status)).toBe(true);
  });

  it.each([
    "Circulação condicionada",
    "Circulação com atrasos",
    "Existem perturbações na circulação",
    "O tempo de espera pode ser superior ao normal",
    "Linha Azul reabriu com circulação com atrasos",
  ])("considera %s uma circulação degradada", (status) => {
    expect(classifyLineStatus(status)).toBe("delayed");
    expect(hasLineProblem(status)).toBe(true);
  });

  it("mantém o encerramento de uma estação como aviso localizado", () => {
    const status = "A estação Cais do Sodré está encerrada devido a trabalhos";

    expect(classifyLineStatus(status)).toBe("station_closed");
    expect(hasLineProblem(status)).toBe(true);
  });

  it.each([
    "Linha Azul: serviço encerrado",
    "Linha Azul encerrada desde as 00 horas",
  ])("não trata %s como uma perturbação", (status) => {
    expect(classifyLineStatus(status)).toBe("out_of_service");
    expect(hasLineProblem(status)).toBe(false);
  });

  it("não publica como perturbação um texto desconhecido", () => {
    expect(classifyLineStatus("Informação temporária")).toBe("unknown");
    expect(hasLineProblem("Informação temporária")).toBe(false);
  });
});
