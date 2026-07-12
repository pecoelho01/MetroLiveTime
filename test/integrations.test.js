const assert = require("node:assert/strict");
const test = require("node:test");
const { getExitAddress, getGeocode, getStationExits } = require("../lib/location");
const { getWaiting, parseElevatorStatus } = require("../lib/metro-lisboa");
const { decodeHtml } = require("../lib/text");
const { resolveWaitingDestinations, waitingPayloadForStation } = require("../lib/waiting-resolver");

test("limpa texto HTML devolvido pelas fontes externas", () => {
  assert.equal(decodeHtml("  Elevador&nbsp;<strong>Operacional</strong>  "), "Elevador Operacional");
});

test("interpreta o estado dos elevadores por estação", () => {
  const html = `
    <div class="accordionElev__title"><div>Alameda</div></div>
    <table><tr><td>Tipo</td><td>01</td><td>Átrio</td><td>Operacional</td></tr></table>
    <div class="accordionElev__title"><div>Oriente</div></div>
    <table><tr><td>Tipo</td><td>02</td><td>Cais</td><td>Fora de serviço</td></tr></table>
  `;
  const result = parseElevatorStatus(html);

  assert.equal(result.stations.length, 2);
  assert.equal(result.stations[0].status, "operational");
  assert.equal(result.stations[1].outOfService, 1);
});

test("ignora tabelas que aparecem depois do equipamento da última estação", () => {
  const html = `
    <div class="accordionElev__title"><div>São Sebastião</div></div>
    <table><tbody>
      <tr><td>Tipo</td><td>01</td><td>Átrio</td><td>Operacional</td></tr>
    </tbody></table>
    <table><tbody>
      <tr><td>Outro</td><td>99</td><td>Conteúdo externo</td><td></td></tr>
    </tbody></table>
  `;
  const result = parseElevatorStatus(html);

  assert.equal(result.stations[0].total, 1);
  assert.equal(result.stations[0].operational, 1);
});

test("valida pedidos de localização antes de usar serviços externos", async () => {
  await assert.rejects(getGeocode("ab"), { status: 400 });
  await assert.rejects(getStationExits("", "xx", 0, 0), { status: 400 });
  await assert.rejects(getExitAddress("x", "y"), { status: 400 });
});

test("explica quando faltam credenciais para tempos reais", async () => {
  const previousToken = process.env.METRO_API_TOKEN;
  const previousKey = process.env.METRO_CONSUMER_KEY;
  const previousSecret = process.env.METRO_CONSUMER_SECRET;
  delete process.env.METRO_API_TOKEN;
  delete process.env.METRO_CONSUMER_KEY;
  delete process.env.METRO_CONSUMER_SECRET;

  try {
    await assert.rejects(getWaiting("AM"), {
      status: 503,
      payload: { error: "missing_credentials" },
    });
  } finally {
    restoreEnvironmentVariable("METRO_API_TOKEN", previousToken);
    restoreEnvironmentVariable("METRO_CONSUMER_KEY", previousKey);
    restoreEnvironmentVariable("METRO_CONSUMER_SECRET", previousSecret);
  }
});

test("mantém Campo Grande mesmo quando existem previsões para Odivelas", () => {
  const payload = waitingFixture({ includeDownstreamEvidence: true });
  const result = resolveWaitingDestinations(payload);
  const campoPequeno = result.resposta.find((record) => record.stop_id === "CP");

  assert.equal(campoPequeno.destino, "45");
  assert.equal(campoPequeno.destino1, undefined);
  assert.equal(campoPequeno.origemDestino1, undefined);
  assert.equal(waitingPayloadForStation(result, "cp").resposta.length, 1);
});

test("mantém Campo Grande sem previsões depois do terminal", () => {
  const payload = waitingFixture({ includeDownstreamEvidence: false });
  const result = resolveWaitingDestinations(payload);
  const campoPequeno = result.resposta.find((record) => record.stop_id === "CP");

  assert.equal(campoPequeno.destino, "45");
  assert.equal(campoPequeno.destino1, undefined);
});

function waitingFixture({ includeDownstreamEvidence }) {
  const records = [{
    stop_id: "CP",
    hora: "20260711190000",
    comboio: "2B",
    tempoChegada1: 300,
    destino: "45",
  }];

  if (includeDownstreamEvidence) {
    records.push({
      stop_id: "RA",
      hora: "20260711190002",
      comboio: "2B",
      tempoChegada1: 0,
      destino: "43",
    });
  } else {
    records.push({
      stop_id: "RA",
      hora: "20260711190002",
      comboio: "2B",
      tempoChegada1: 1800,
      destino: "43",
    });
  }

  return { resposta: records, codigo: "200" };
}

function restoreEnvironmentVariable(name, value) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}
