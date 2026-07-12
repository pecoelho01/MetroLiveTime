const assert = require("node:assert/strict");
const test = require("node:test");
const {
  elevatorSummary,
  runCheck,
  summarizeNetworkLines,
  summarizeWaitingLines,
  waitingLineForRecord,
} = require("../lib/admin-health");

test("detalha o estado operacional de cada linha", () => {
  const result = summarizeNetworkLines({
    azul: "ok",
    amarela: "Circulação condicionada",
    verde: "Circulação interrompida por avaria",
  });

  assert.deepEqual(result, [
    { name: "Azul", received: true, status: "available", detail: "Operacional" },
    { name: "Amarela", received: true, status: "degraded", detail: "Circulação condicionada" },
    { name: "Verde", received: true, status: "unavailable", detail: "Circulação interrompida por avaria" },
    { name: "Vermelha", received: false, status: "unavailable", detail: "Sem informação" },
  ]);
});

test("resume equipamentos operacionais em relação ao total", () => {
  const result = elevatorSummary([
    { name: "Alameda", operational: 3, total: 4 },
    { name: "Oriente", operational: 2, total: 2 },
  ]);

  assert.deepEqual(result, {
    detail: "5 / 6 elevadores operacionais (83%) em 2 estações",
    status: "degraded",
  });
});

test("resume as previsões recebidas individualmente por linha", () => {
  const result = summarizeWaitingLines([
    { linha: "AZ", stop_id: "AV", tempoChegada1: 60, tempoChegada2: 180 },
    { stop_id: "CP", destino: "43", tempoChegada1: 90 },
    { stop_id: "AL", destino: "45", tempoChegada1: 120 },
    { stop_id: "AP", destino: "60", tempoChegada1: 30 },
  ]);

  assert.deepEqual(result, [
    { name: "Azul", status: "available", predictions: 2, totalPredictions: 2, percentage: 100 },
    { name: "Amarela", status: "available", predictions: 1, totalPredictions: 1, percentage: 100 },
    { name: "Verde", status: "available", predictions: 1, totalPredictions: 1, percentage: 100 },
    { name: "Vermelha", status: "available", predictions: 1, totalPredictions: 1, percentage: 100 },
  ]);
});

test("assinala uma linha sem tempos como indisponível", () => {
  const result = summarizeWaitingLines([
    { linha: "Azul", tempoChegada1: "--", tempoChegada2: "--", tempoChegada3: "--" },
    { linha: "Amarela", tempoChegada1: 60 },
    { linha: "Verde", tempoChegada1: 60 },
  ]);

  assert.equal(result.find((line) => line.name === "Azul").status, "unavailable");
  assert.equal(result.find((line) => line.name === "Azul").predictions, 0);
  assert.equal(result.find((line) => line.name === "Azul").totalPredictions, 3);
  assert.equal(result.find((line) => line.name === "Azul").percentage, 0);
  assert.equal(result.find((line) => line.name === "Vermelha").status, "unavailable");
  assert.equal(result.find((line) => line.name === "Vermelha").predictions, 0);
});

test("usa estação e destino para resolver linhas sem identificação explícita", () => {
  assert.equal(waitingLineForRecord({ stop_id: "AL", destino: "45" }), "Verde");
  assert.equal(waitingLineForRecord({ stop_id: "SS", destino: "38" }), null);
  assert.equal(waitingLineForRecord({ stop_id: "AP" }), "Vermelha");
});

test("preserva um estado degradado devolvido pela verificação", async () => {
  const result = await runCheck("waiting-times", "Tempos", async () => ({
    detail: "3 previsões recebidas",
    status: "degraded",
    lineChecks: [],
  }));

  assert.equal(result.status, "degraded");
  assert.deepEqual(result.lineChecks, []);
});
