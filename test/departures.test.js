const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

function loadDeparturesContext() {
  const context = {
    activeNetwork: { id: "lisbon", statusLines: ["Azul", "Amarela", "Verde", "Vermelha"] },
    document: {},
    liveMapState: { followedTrainId: "", followedStationCode: "" },
    window: {},
    selectedStation: null,
    t: (key) => ({
      destination: "Destino",
      now: "Agora",
    }[key] || key),
    normalizeText(value) {
      return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    },
    BETWEEN_STATIONS_SECONDS: 140,
    LIVE_MAP_DWELL_SECONDS: 20,
    LIVE_MAP_RUN_BUCKET_SECONDS: 45,
    SERVICE_START_MINUTES: 390,
    SERVICE_END_MINUTES: 1505,
  };

  vm.createContext(context);
  vm.runInContext(`${readFileSync("src/js/data/lisbon.js", "utf8")}
    Object.assign(this, {
      destinationLineOptions,
      destinationLines,
      destinationNames,
      lisbonLineClass,
      lisbonLineHeadwayMinutes,
      lisbonLineRoutes,
      lisbonLineTerminals,
      lisbonStations,
    });
  `, context);

  Object.assign(context, {
    lineClass: context.lisbonLineClass,
    lineHeadwayMinutes: context.lisbonLineHeadwayMinutes,
    lineRoutes: context.lisbonLineRoutes,
    lineTerminals: context.lisbonLineTerminals,
    stations: context.lisbonStations,
  });
  context.stationNamesByCode = Object.fromEntries(context.stations.map((station) => [station.code, station.name]));

  vm.runInContext(`${readFileSync("src/js/features/departures.js", "utf8")}
    Object.assign(this, {
      expandTrainItem,
      groupByDestination,
      liveMapTrainIdForPrediction,
    });
  `, context);
  vm.runInContext(`${readFileSync("src/js/features/map.js", "utf8")}
    Object.assign(this, {
      buildLiveMapTrains,
    });
  `, context);

  return context;
}

test("usa o terminal da Amarela para identificar comboios com destino operacional Campo Grande", () => {
  const context = loadDeparturesContext();
  const station = context.stations.find((item) => item.code === "MP");
  context.selectedStation = station;

  const train = context.expandTrainItem({
    stop_id: "MP",
    cais: "M28O",
    comboio: "1B",
    tempoChegada1: 89,
    destino: "45",
  }, station)[0];

  assert.equal(train.source, "live");
  assert.equal(train.destination, "Campo Grande");
  assert.equal(train.destinationCode, "CG");
  assert.equal(train.directionDestinationCode, "OD");
  assert.equal(context.liveMapTrainIdForPrediction(train, station), "Amarela|toward-start|OD|1B");
});

test("não cria previsão para Odivelas quando há tempo real para esse sentido", () => {
  const context = loadDeparturesContext();
  context.selectedStation = context.stations.find((item) => item.code === "MP");

  const groups = context.groupByDestination([{
    stop_id: "MP",
    cais: "M28O",
    comboio: "1B",
    tempoChegada1: 89,
    destino: "45",
  }]);

  const yellowGroups = groups.filter((group) => group.line === "Amarela");

  assert.equal(yellowGroups.length, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(yellowGroups.map((group) => [group.destination, group.source]))), [
    ["Campo Grande", "live"],
    ["Rato", "estimated"],
  ]);
});

test("agrupa no mapa o mesmo comboio da Amarela entre Rato e Entrecampos", () => {
  const context = loadDeparturesContext();
  const trains = context.buildLiveMapTrains({
    resposta: [
      { stop_id: "RA", comboio: "1B", tempoChegada1: 18, destino: "43" },
      { stop_id: "MP", comboio: "1B", tempoChegada1: 89, destino: "45" },
      { stop_id: "PI", comboio: "1B", tempoChegada1: 174, destino: "45" },
      { stop_id: "SA", comboio: "1B", tempoChegada1: 247, destino: "45" },
      { stop_id: "EC", comboio: "1B", tempoChegada1: 302, destino: "43" },
    ],
  }, 1784376000000);
  const yellowTrains = trains.filter((train) => train.line === "Amarela" && train.vehicleId === "1B");

  assert.equal(yellowTrains.length, 1);
  assert.equal(yellowTrains[0].id, "Amarela|toward-start|OD|1B");
  assert.equal(yellowTrains[0].destinationCode, "OD");
  assert.deepEqual(JSON.parse(JSON.stringify(yellowTrains[0].stationSamples.map((sample) => sample.stationCode))), [
    "RA",
    "MP",
    "PI",
    "SA",
    "EC",
  ]);
});
