import { describe, expect, it } from "vitest";

import { isInterrupted } from "../../../../supabase/functions/monitor-interruptions/interruption-status";

describe("isInterrupted", () => {
  it.each([
    "Linha Azul: encerrada",
    "Linha Amarela: serviço encerrado",
    "Linha Verde encerrada",
    "Linha Vermelha: servico encerrado",
  ])("ignora o encerramento noturno: %s", (status) => {
    expect(isInterrupted(status, new Date("2026-08-24T02:00:00+01:00"))).toBe(false);
  });

  it("mantém um encerramento durante o dia como interrupção", () => {
    expect(
      isInterrupted("Linha Azul: encerrada", new Date("2026-08-24T12:00:00+01:00")),
    ).toBe(true);
  });

  it("não ignora outras interrupções durante a noite", () => {
    expect(
      isInterrupted(
        "Linha Azul: circulação interrompida",
        new Date("2026-08-24T02:00:00+01:00"),
      ),
    ).toBe(true);
  });

  it("respeita os limites do período noturno em Lisboa", () => {
    const status = "Linha Azul: encerrada";

    expect(isInterrupted(status, new Date("2026-08-23T23:00:00Z"))).toBe(false);
    expect(isInterrupted(status, new Date("2026-08-24T03:59:59Z"))).toBe(false);
    expect(isInterrupted(status, new Date("2026-08-24T04:00:00Z"))).toBe(true);
  });
});
