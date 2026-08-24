import { describe, expect, it } from "vitest";
import {
  classifyLineStatus as classifyMonitorLineStatus,
  hasLineProblem as monitorHasLineProblem,
  isInterruptedLineStatus,
} from "../../../../supabase/functions/monitor-interruptions/line-status";
import {
  classifyLineStatus,
  hasLineProblem,
} from "@/app/(metro)/[network]/lib/status-utils";

const observedStatuses = [
  "Ok",
  "Linha Azul: reabriu",
  "Linha Azul: circulação restabelecida",
  "Circulação normalizada após uma interrupção",
  "circulação interrompida devido a avaria de comboio",
  "A circulação só se efetua entre Odivelas e Campo Grande",
  "circulação com atrasos. O tempo de espera pode ser superior ao normal",
  "Linha Azul reabriu com circulação com atrasos",
  "A estação Cais do Sodré está encerrada devido a trabalhos",
  "Linha Azul: serviço encerrado",
  "Linha Azul encerrada desde as 00 horas",
  "Informação temporária",
];

describe("classificação usada pelo monitor", () => {
  it.each(observedStatuses)("mantém %s consistente com a aplicação", (status) => {
    expect(classifyMonitorLineStatus(status)).toBe(classifyLineStatus(status));
    expect(monitorHasLineProblem(status)).toBe(hasLineProblem(status));
  });

  it("regista no histórico apenas interrupções explícitas", () => {
    expect(isInterruptedLineStatus("Circulação interrompida devido a avaria")).toBe(true);
    expect(isInterruptedLineStatus("Linha Azul: serviço encerrado")).toBe(false);
    expect(isInterruptedLineStatus("A estação Cais do Sodré está encerrada")).toBe(false);
  });
});
