const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

const projectFile = (path) => readFileSync(path, "utf8");

function createDeparturesContext() {
  const context = vm.createContext({
    console,
    window: {},
  });

  vm.runInContext(`
    var lineRoutes = {};
    var lineTerminals = {};
    var lineHeadwayMinutes = {};
    var stations = [];
    var stationNamesByCode = {};
    var selectedStation = null;
    var lineClass = {};
    var SERVICE_START_MINUTES = 390;
    var SERVICE_END_MINUTES = 1500;
    var BETWEEN_STATIONS_SECONDS = 105;
    function normalizeText(value) {
      return String(value || "").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();
    }
    function t(key) { return key === "destination" ? "Destino" : key; }
  `, context);

  vm.runInContext(projectFile("src/js/features/departures.js"), context);
  return context;
}

function assertTerminalDirections(context, network) {
  context.network = network;
  const results = vm.runInContext(`
    lineRoutes = network.lineRoutes;
    lineTerminals = network.lineTerminals;
    stations = network.stations;
    stationNamesByCode = Object.fromEntries(stations.map((station) => [station.code, station.name]));
    Object.entries(lineRoutes).flatMap(([line, route]) => {
      const endpoints = [route[0], route[route.length - 1]];
      return endpoints.map((stationCode, endpointIndex) => {
        const outboundDestination = endpoints[endpointIndex === 0 ? 1 : 0];
        selectedStation = stations.find((station) => station.code === stationCode);
        const groups = groupByDestination([
          { line, destination: stationCode, minutes: 1 },
          { line, destination: outboundDestination, minutes: 2 },
        ], { includeEstimates: false });
        return {
          line,
          stationCode,
          outboundDestination,
          destinations: groups.map((group) => group.trains[0].destinationCode),
        };
      });
    });
  `, context);

  results.forEach(({ line, stationCode, outboundDestination, destinations }) => {
    assert.deepEqual(
      [...destinations],
      [outboundDestination],
      `${line} em ${stationCode} deve mostrar apenas o sentido de saída`,
    );
  });
}

test("todas as estações terminais mostram apenas o sentido de saída", () => {
  const context = createDeparturesContext();
  vm.runInContext(projectFile("src/js/data/lisbon.js"), context);
  vm.runInContext(projectFile("src/static/porto-data.js"), context);

  const lisbon = vm.runInContext(`({
    stations: lisbonStations,
    lineRoutes: lisbonLineRoutes,
    lineTerminals: lisbonLineTerminals,
  })`, context);
  const porto = vm.runInContext(`({
    stations: window.PORTO_METRO_DATA.stations,
    lineRoutes: window.PORTO_METRO_DATA.lineRoutes,
    lineTerminals: window.PORTO_METRO_DATA.lineTerminals,
  })`, context);

  assertTerminalDirections(context, lisbon);
  assertTerminalDirections(context, porto);
});
