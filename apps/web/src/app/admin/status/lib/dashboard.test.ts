import { describe, expect, it } from "vitest";
import {
  countStatuses,
  createAttentionItems,
} from "@/app/admin/status/lib/dashboard";
import type { HealthCheck } from "@/app/admin/status/lib/types";

const checks: HealthCheck[] = [
  {
    id: "line-status",
    name: "Estado das linhas",
    status: "available",
    latencyMs: 12,
    detail: "4 / 4 linhas com estado atualizado",
    lineChecks: [
      { name: "Azul", status: "available", detail: "Operacional" },
      { name: "Verde", status: "degraded", detail: "Circulação interrompida" },
    ],
  },
  {
    id: "waiting-times",
    name: "Tempos em tempo real",
    status: "unavailable",
    latencyMs: 2,
    detail: "Credenciais em falta",
  },
];

describe("resumo da dashboard administrativa", () => {
  it("conta os serviços por estado", () => {
    expect(countStatuses(checks)).toEqual({
      available: 1,
      degraded: 0,
      unavailable: 1,
    });
  });

  it("inclui problemas técnicos e operacionais por ordem de gravidade", () => {
    expect(createAttentionItems(checks)).toEqual([
      {
        id: "waiting-times",
        name: "Tempos em tempo real",
        detail: "Credenciais em falta",
        status: "unavailable",
      },
      {
        id: "line-status-Verde",
        name: "Estado das linhas · Linha Verde",
        detail: "Circulação interrompida",
        status: "degraded",
      },
    ]);
  });
});
