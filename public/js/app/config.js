// Dados estáticos, configuração das redes e referências aos elementos da página.

const lisbonStations = [
  { code: "AP", name: "Aeroporto", lines: ["Vermelha"] },
  { code: "AM", name: "Alameda", lines: ["Verde", "Vermelha"] },
  { code: "AF", name: "Alfornelos", lines: ["Azul"] },
  { code: "AH", name: "Alto dos Moinhos", lines: ["Azul"] },
  { code: "AL", name: "Alvalade", lines: ["Verde"] },
  { code: "AS", name: "Amadora Este", lines: ["Azul"] },
  { code: "AX", name: "Ameixoeira", lines: ["Amarela"] },
  { code: "AN", name: "Anjos", lines: ["Verde"] },
  { code: "AE", name: "Areeiro", lines: ["Verde"] },
  { code: "AR", name: "Arroios", lines: ["Verde"] },
  { code: "AV", name: "Avenida", lines: ["Azul"] },
  { code: "BC", name: "Baixa-Chiado", lines: ["Azul", "Verde"] },
  { code: "BV", name: "Bela Vista", lines: ["Vermelha"] },
  { code: "CR", name: "Cabo Ruivo", lines: ["Vermelha"] },
  { code: "CS", name: "Cais do Sodré", lines: ["Verde"] },
  { code: "CG", name: "Campo Grande", lines: ["Amarela", "Verde"] },
  { code: "CP", name: "Campo Pequeno", lines: ["Amarela"] },
  { code: "CA", name: "Carnide", lines: ["Azul"] },
  { code: "CH", name: "Chelas", lines: ["Vermelha"] },
  { code: "CU", name: "Cidade Universitária", lines: ["Amarela"] },
  { code: "CM", name: "Colégio Militar / Luz", lines: ["Azul"] },
  { code: "EN", name: "Encarnação", lines: ["Vermelha"] },
  { code: "EC", name: "Entre Campos", lines: ["Amarela"] },
  { code: "IN", name: "Intendente", lines: ["Verde"] },
  { code: "JZ", name: "Jardim Zoológico", lines: ["Azul"] },
  { code: "LA", name: "Laranjeiras", lines: ["Azul"] },
  { code: "LU", name: "Lumiar", lines: ["Amarela"] },
  { code: "MP", name: "Marquês de Pombal", lines: ["Azul", "Amarela"] },
  { code: "MM", name: "Martim Moniz", lines: ["Verde"] },
  { code: "MO", name: "Moscavide", lines: ["Vermelha"] },
  { code: "OD", name: "Odivelas", lines: ["Amarela"] },
  { code: "OL", name: "Olaias", lines: ["Vermelha"] },
  { code: "OS", name: "Olivais", lines: ["Vermelha"] },
  { code: "OR", name: "Oriente", lines: ["Vermelha"] },
  { code: "PA", name: "Parque", lines: ["Azul"] },
  { code: "PI", name: "Picoas", lines: ["Amarela"] },
  { code: "PO", name: "Pontinha", lines: ["Azul"] },
  { code: "PE", name: "Praça de Espanha", lines: ["Azul"] },
  { code: "QC", name: "Quinta das Conchas", lines: ["Amarela"] },
  { code: "RA", name: "Rato", lines: ["Amarela"] },
  { code: "RB", name: "Reboleira", lines: ["Azul"] },
  { code: "RE", name: "Restauradores", lines: ["Azul"] },
  { code: "RM", name: "Roma", lines: ["Verde"] },
  { code: "RO", name: "Rossio", lines: ["Verde"] },
  { code: "SA", name: "Saldanha", lines: ["Amarela", "Vermelha"] },
  { code: "SP", name: "Santa Apolónia", lines: ["Azul"] },
  { code: "SS", name: "São Sebastião", lines: ["Azul", "Vermelha"] },
  { code: "SR", name: "Senhor Roubado", lines: ["Amarela"] },
  { code: "TE", name: "Telheiras", lines: ["Verde"] },
  { code: "TP", name: "Terreiro do Paço", lines: ["Azul"] },
];

const lisbonLineClass = {
  Amarela: "yellow",
  Azul: "blue",
  Verde: "green",
  Vermelha: "red",
};

const lisbonStationCoordinates = {
  AE: [38.7430, -9.1349],
  AF: [38.7648, -9.2058],
  AH: [38.7479, -9.1797],
  AL: [38.7533, -9.1433],
  AM: [38.7369, -9.1337],
  AN: [38.7264, -9.1342],
  AP: [38.7686, -9.1286],
  AR: [38.7334, -9.1344],
  AS: [38.7597, -9.2194],
  AV: [38.7203, -9.1452],
  AX: [38.7792, -9.1597],
  BC: [38.7106, -9.1402],
  BV: [38.7478, -9.1174],
  CA: [38.7608, -9.1922],
  CG: [38.7602, -9.1579],
  CH: [38.7532, -9.1132],
  CM: [38.7536, -9.1888],
  CP: [38.7415, -9.1476],
  CR: [38.7621, -9.1043],
  CS: [38.7056, -9.1442],
  CU: [38.7512, -9.1586],
  EC: [38.7477, -9.1486],
  EN: [38.7754, -9.1177],
  IN: [38.7222, -9.1357],
  JZ: [38.7411, -9.1686],
  LA: [38.7483, -9.1738],
  LU: [38.7730, -9.1596],
  MM: [38.7164, -9.1366],
  MO: [38.7766, -9.1025],
  MP: [38.7246, -9.1500],
  OD: [38.7935, -9.1732],
  OL: [38.7401, -9.1220],
  OR: [38.7679, -9.0990],
  OS: [38.7607, -9.1115],
  PA: [38.7292, -9.1505],
  PE: [38.7374, -9.1599],
  PI: [38.7308, -9.1467],
  PO: [38.7624, -9.1962],
  QC: [38.7670, -9.1558],
  RA: [38.7200, -9.1557],
  RB: [38.7519, -9.2242],
  RE: [38.7153, -9.1420],
  RM: [38.7487, -9.1416],
  RO: [38.7139, -9.1387],
  SA: [38.7350, -9.1450],
  SP: [38.7138, -9.1225],
  SR: [38.7857, -9.1715],
  SS: [38.7340, -9.1545],
  TE: [38.7609, -9.1664],
  TP: [38.7073, -9.1339],
};

const destinationNames = {
  33: "Reboleira",
  34: "Amadora Este",
  35: "Pontinha",
  36: "Colégio Militar/Luz",
  37: "Laranjeiras",
  38: "São Sebastião",
  39: "Avenida",
  40: "Baixa-Chiado",
  41: "Terreiro do Paço",
  42: "Santa Apolónia",
  43: "Odivelas",
  44: "Lumiar",
  45: "Campo Grande",
  46: "Campo Pequeno",
  48: "Rato",
  50: "Telheiras",
  51: "Alvalade",
  52: "Alameda",
  53: "Martim Moniz",
  54: "Cais do Sodré",
  56: "Bela Vista",
  57: "Chelas",
  59: "Moscavide",
  60: "Aeroporto",
};

const destinationLines = {
  33: "Azul",
  34: "Azul",
  35: "Azul",
  36: "Azul",
  37: "Azul",
  38: "Azul",
  39: "Azul",
  40: "Azul",
  41: "Azul",
  42: "Azul",
  43: "Amarela",
  44: "Amarela",
  45: "Amarela",
  46: "Amarela",
  48: "Amarela",
  50: "Verde",
  51: "Verde",
  52: "Verde",
  53: "Verde",
  54: "Verde",
  56: "Vermelha",
  57: "Vermelha",
  59: "Vermelha",
  60: "Vermelha",
};

const destinationLineOptions = {
  38: ["Azul", "Vermelha"],
  40: ["Azul", "Verde"],
  45: ["Amarela", "Verde"],
  52: ["Verde", "Vermelha"],
};

const lisbonLineRoutes = {
  Azul: ["RB", "AS", "AF", "PO", "CA", "CM", "AH", "LA", "JZ", "PE", "SS", "MP", "PA", "AV", "RE", "BC", "TP", "SP"],
  Amarela: ["OD", "SR", "AX", "LU", "QC", "CG", "CU", "EC", "CP", "SA", "PI", "MP", "RA"],
  Verde: ["TE", "CG", "AL", "RM", "AE", "AM", "AR", "AN", "IN", "MM", "RO", "BC", "CS"],
  Vermelha: ["AP", "EN", "MO", "OR", "CR", "OS", "CH", "OL", "BV", "AM", "SA", "SS"],
};

const lisbonLineTerminals = {
  Azul: ["RB", "SP"],
  Amarela: ["OD", "RA"],
  Verde: ["TE", "CS"],
  Vermelha: ["AP", "SS"],
};

const lisbonLineHeadwayMinutes = {
  Azul: 7,
  Amarela: 7,
  Verde: 9,
  Vermelha: 10,
};

const lisbonLimitedAccessibilityStations = new Set(["AV", "JZ", "PA", "PE"]);

const networkConfigs = {
  lisbon: {
    id: "lisbon",
    label: "Metro de Lisboa",
    sunlightCoordinates: [38.7223, -9.1393],
    stationLabel: "Estação",
    mapPrefix: "Metro",
    dataMode: "live",
    stations: lisbonStations,
    lineClass: lisbonLineClass,
    coordinates: lisbonStationCoordinates,
    lineRoutes: lisbonLineRoutes,
    lineTerminals: lisbonLineTerminals,
    lineHeadwayMinutes: lisbonLineHeadwayMinutes,
    statusLines: ["Azul", "Amarela", "Verde", "Vermelha"],
    waitingPath: (code) => `/api/waiting/${code}`,
  },
  porto: {
    id: "porto",
    label: "Metro do Porto",
    sunlightCoordinates: [41.1579, -8.6291],
    stationLabel: "Estação",
    mapPrefix: "Metro do Porto",
    dataMode: "estimated",
    stations: window.PORTO_METRO_DATA?.stations || [],
    lineClass: window.PORTO_METRO_DATA?.lineClass || {},
    coordinates: window.PORTO_METRO_DATA?.coordinates || {},
    lineRoutes: window.PORTO_METRO_DATA?.lineRoutes || {},
    lineTerminals: window.PORTO_METRO_DATA?.lineTerminals || {},
    lineHeadwayMinutes: window.PORTO_METRO_DATA?.lineHeadwayMinutes || {},
    statusLines: ["A", "B", "Bx", "C", "D", "E", "F"],
    waitingPath: null,
  },
};

let activeNetwork = null;
let stations = [];
let lineClass = {};
let stationCoordinates = {};
let lineRoutes = {};
let lineTerminals = {};
let lineHeadwayMinutes = {};
let stationNamesByCode = {};
const SERVICE_START_MINUTES = 6 * 60 + 30;
const SERVICE_END_MINUTES = 25 * 60;
const BETWEEN_STATIONS_SECONDS = 105;
const AUTOMATIC_THEME_REFRESH_MS = 5 * 60 * 1000;
const TRANSFER_SECONDS = 4 * 60;
const MAX_METRO_WALKING_DISTANCE = 1200;

const journeyAccessGuides = {
  lisbon: {
    AP: { entrance: "Terminal 1 / zona de chegadas", exit: "Terminal 1 / zona de partidas e chegadas" },
    BC: {
      entrance: "Largo do Chiado ou Rua do Crucifixo",
      exit: "Largo do Chiado",
      alternatives: [
        { keywords: ["baixa", "rua augusta", "comercio", "rossio"], label: "Rua do Crucifixo / Baixa" },
        { keywords: ["chiado", "bica", "bairro alto", "camoes"], label: "Largo do Chiado" },
      ],
    },
    CS: { entrance: "Praça Duque da Terceira / terminal fluvial", exit: "Praça Duque da Terceira / estação ferroviária e terminal fluvial" },
    CU: {
      entrance: "Avenida Professor Gama Pinto",
      exit: "Avenida Professor Gama Pinto",
      alternatives: [
        { keywords: ["iscte", "forcas armadas", "forças armadas"], label: "Avenida Professor Gama Pinto, em direção à Avenida das Forças Armadas" },
        { keywords: ["hospital santa maria", "santa maria"], label: "Hospital de Santa Maria" },
      ],
    },
    EC: {
      entrance: "Avenida da República / Avenida das Forças Armadas",
      exit: "Avenida da República",
      alternatives: [
        { keywords: ["iscte", "forcas armadas", "forças armadas"], label: "Avenida das Forças Armadas / ISCTE" },
        { keywords: ["entrecampos", "estacao", "estação"], label: "Estação ferroviária de Entrecampos" },
      ],
    },
    JZ: { entrance: "Sete Rios / terminal rodoviário", exit: "Sete Rios / terminal rodoviário e estação ferroviária" },
    MP: {
      entrance: "Praça Marquês de Pombal",
      exit: "Praça Marquês de Pombal",
      alternatives: [
        { keywords: ["parque eduardo", "el corte", "fontes pereira"], label: "Parque Eduardo VII / Avenida Fontes Pereira de Melo" },
        { keywords: ["liberdade", "avenida"], label: "Avenida da Liberdade" },
      ],
    },
    OR: { entrance: "Gare do Oriente", exit: "Gare do Oriente / Centro Vasco da Gama" },
    SA: { entrance: "Praça Duque de Saldanha", exit: "Praça Duque de Saldanha / Avenida da República" },
    SP: { entrance: "Estação de Santa Apolónia", exit: "Estação ferroviária / Avenida Infante D. Henrique" },
    SS: { entrance: "Avenida António Augusto de Aguiar", exit: "Avenida António Augusto de Aguiar / El Corte Inglés" },
    TP: { entrance: "Praça do Comércio", exit: "Praça do Comércio / Avenida Infante D. Henrique" },
  },
  porto: {
    P5782: { entrance: "Terminal do Aeroporto", exit: "Terminal do Aeroporto" },
    P5703: { entrance: "Estação de Campanhã", exit: "Estação ferroviária e terminal intermodal" },
    P5706: { entrance: "Avenida da Boavista / Casa da Música", exit: "Casa da Música / terminal rodoviário" },
    P5726: { entrance: "Avenida dos Aliados / Rua de Camões", exit: "Avenida dos Aliados / Rua de Camões" },
    P5699: { entrance: "Rua de Fernandes Tomás", exit: "Mercado do Bolhão / Rua de Santa Catarina" },
    P5778: { entrance: "Praça de Almeida Garrett", exit: "Estação de São Bento / Avenida dos Aliados" },
  },
};

const lisbonTransportInterfaces = [
  {
    stationCode: "CS",
    label: "Cais do Sodré",
    connection: "estação ferroviária ou terminal fluvial",
    keywords: ["cascais", "estoril", "carcavelos", "parede", "oeiras", "paco de arcos", "paço de arcos", "caxias", "alges", "algés", "cacilhas", "seixal", "almada", "montijo"],
    connectionRules: [
      { keywords: ["cascais", "estoril", "carcavelos", "parede", "oeiras", "paco de arcos", "paço de arcos", "caxias", "alges", "algés"], connection: "estação ferroviária" },
      { keywords: ["cacilhas", "seixal", "almada", "montijo"], connection: "terminal fluvial" },
    ],
    coordinates: [38.70525, -9.14418],
  },
  {
    stationCode: "TP",
    label: "Terreiro do Paço",
    connection: "terminal fluvial",
    keywords: ["barreiro", "moita", "baixa da banheira", "lavradio"],
    coordinates: [38.70668, -9.13439],
  },
  {
    stationCode: "JZ",
    label: "Sete Rios",
    connection: "estação ferroviária ou terminal rodoviário",
    keywords: ["setubal", "setúbal", "palmela", "pinhal novo", "pragal", "corroios", "coina", "fogueteiro", "foros de amora", "quinta do conde", "azeitao", "azeitão", "fernao ferro", "fernão ferro", "charneca da caparica", "sesimbra"],
    connectionRules: [
      { keywords: ["setubal", "setúbal", "palmela", "pinhal novo", "pragal", "corroios", "coina", "fogueteiro", "foros de amora", "quinta do conde", "azeitao", "azeitão", "fernao ferro", "fernão ferro", "charneca da caparica"], connection: "estação ferroviária de Sete Rios" },
      { keywords: ["sesimbra"], connection: "terminal rodoviário de Sete Rios" },
    ],
    coordinates: [38.74156, -9.16836],
  },
  {
    stationCode: "CG",
    label: "Campo Grande",
    connection: "terminal rodoviário",
    keywords: ["ericeira", "mafra", "malveira", "loures", "bucelas"],
    coordinates: [38.76003, -9.15775],
  },
  {
    stationCode: "OR",
    label: "Oriente",
    connection: "estação ferroviária ou terminal rodoviário",
    keywords: ["vila franca", "alverca", "povoa de santa iria", "póvoa de santa iria", "santa iria de azoia", "santa iria de azóia", "sacavem", "sacavém", "alcochete"],
    connectionRules: [
      { keywords: ["vila franca", "alverca", "povoa de santa iria", "póvoa de santa iria", "santa iria de azoia", "santa iria de azóia"], connection: "estação ferroviária do Oriente" },
      { keywords: ["sacavem", "sacavém", "alcochete"], connection: "terminal rodoviário do Oriente" },
    ],
    coordinates: [38.76788, -9.09913],
  },
  {
    stationCode: "RB",
    label: "Reboleira",
    connection: "estação ferroviária e autocarros metropolitanos",
    keywords: ["sintra", "queluz", "cacem", "cacém", "massama", "massamá", "agualva", "mira sintra"],
    coordinates: [38.75172, -9.22416],
  },
  {
    stationCode: "CM",
    label: "Colégio Militar / Luz",
    connection: "paragens de autocarro junto ao Centro Colombo",
    keywords: ["carnaxide", "linda a velha", "linda-a-velha", "queijas"],
    coordinates: [38.7536, -9.1888],
  },
];

const networkChoice = document.querySelector("#networkChoice");
const appShell = document.querySelector("#appShell");
const networkOptions = document.querySelectorAll(".network-option");
const networkEyebrow = document.querySelector("#networkEyebrow");
const networkSwitch = document.querySelector("#networkSwitch");
const stationSearch = document.querySelector("#stationSearch");
const stationOptions = document.querySelector("#stationOptions");
const stationSelect = document.querySelector("#stationSelect");
const selectedLine = document.querySelector("#selectedLine");
const selectedName = document.querySelector("#selectedName");
const results = document.querySelector(".results");
const trains = document.querySelector("#trains");
const notice = document.querySelector("#notice");
const lineStatus = document.querySelector("#lineStatus");
const reloadButton = document.querySelector("#reloadButton");
const lastUpdated = document.querySelector("#lastUpdated");
const syncDot = document.querySelector("#syncDot");
const menuItems = document.querySelectorAll(".menu-item");
const views = document.querySelectorAll(".view");
const serviceAlert = document.querySelector("#serviceAlert");
const serviceAlertBody = document.querySelector("#serviceAlertBody");
const serviceAlertClose = document.querySelector("#serviceAlertClose");
const timesCard = document.querySelector("#timesCard");
const timesToggle = document.querySelector("#timesToggle");
const timesToggleIcon = document.querySelector("#timesToggleIcon");
const timesPanel = document.querySelector("#timesPanel");
const locationCard = document.querySelector("#locationCard");
const locationToggle = document.querySelector("#locationToggle");
const locationToggleIcon = document.querySelector("#locationToggleIcon");
const locationPanel = document.querySelector("#locationPanel");
const locationMap = document.querySelector("#locationMap");
const openMapsLink = document.querySelector("#openMapsLink");
const accessibilityCard = document.querySelector("#accessibilityCard");
const accessibilityToggle = document.querySelector("#accessibilityToggle");
const accessibilityToggleIcon = document.querySelector("#accessibilityToggleIcon");
const accessibilityPanel = document.querySelector("#accessibilityPanel");
const accessibilityContent = document.querySelector("#accessibilityContent");
const themeToggle = document.querySelector("#themeToggle");
const nearestButton = document.querySelector("#nearestButton");
const themeColor = document.querySelector("#themeColor");
const favoritesCard = document.querySelector("#favoritesCard");
const favoriteToggle = document.querySelector("#favoriteToggle");
const favoritesList = document.querySelector("#favoritesList");
const themeToggleOutage = document.querySelector("#themeToggleOutage");
const networkSwitchOutage = document.querySelector("#networkSwitchOutage");
const outageLineStatus = document.querySelector("#outageLineStatus");
const outageUpdated = document.querySelector("#outageUpdated");
const networkMap = document.querySelector("#networkMap");
const networkMapTitle = document.querySelector("#networkMapTitle");
const mapActiveTrains = document.querySelector("#mapActiveTrains");
const mapActiveTrainsMeta = document.querySelector("#mapActiveTrainsMeta");
const mapInterruptions24h = document.querySelector("#mapInterruptions24h");
const mapInterruptions7d = document.querySelector("#mapInterruptions7d");
const mapInterruptions30d = document.querySelector("#mapInterruptions30d");
const mapLineFrequencies = document.querySelector("#mapLineFrequencies");
const journeyForm = document.querySelector("#journeyForm");
const journeyOrigin = document.querySelector("#journeyOrigin");
const journeyDestination = document.querySelector("#journeyDestination");
const journeyDestinationOptions = document.querySelector("#journeyDestinationOptions");
const journeyStationOptions = document.querySelector("#journeyStationOptions");
const journeyError = document.querySelector("#journeyError");
const journeyLocationLimit = document.querySelector("#journeyLocationLimit");
const journeyResults = document.querySelector("#journeyResults");
const journeySummary = document.querySelector("#journeySummary");
const journeyTimeline = document.querySelector("#journeyTimeline");
const journeyAccess = document.querySelector("#journeyAccess");

let selectedStation = null;
let currentJourney = null;
let refreshTimer = null;
let journeyRefreshTimer = null;
let journeyDestinationSelection = null;
let journeyDestinationSuggestions = [];
let journeyDestinationActiveIndex = -1;
let journeyDestinationSearchTimer = null;
let journeyDestinationSearchSequence = 0;
let serviceAlertShown = false;
let nearestButtonLabel = nearestButton.textContent;
let favoriteStations = [];
let isApplyingRoute = false;
let elevatorStatusPromise = null;
let elevatorStatusFetchedAt = 0;
const ELEVATOR_STATUS_CACHE_MS = 60 * 1000;
const LIVE_MAP_REFRESH_MS = 20 * 1000;
const LIVE_MAP_TICK_MS = 1000;
const LIVE_MAP_RUN_BUCKET_SECONDS = 45;
const LIVE_MAP_DWELL_SECONDS = 20;
const LIVE_MAP_TILE_SIZE = 256;
const LIVE_MAP_TILE_ZOOM = 13;
const LIVE_MAP_MIN_ZOOM = 0.5;
const LIVE_MAP_MAX_ZOOM = 2.4;
const LIVE_MAP_ZOOM_STEP = 0.25;
const INTERRUPTION_SUMMARY_CACHE_MS = 60 * 1000;
let interruptionSummary = null;
let interruptionSummaryFetchedAt = 0;
let interruptionSummaryLoading = false;
let interruptionSummaryError = false;
const lisbonLineFrequencies = {
  Azul: {
    weekday: [["06:30", "07:00", "7'45''"], ["07:00", "07:30", "6'15''"], ["07:30", "09:30", "5'20''"], ["09:30", "10:00", "5'50''"], ["10:00", "16:30", "7'25''"], ["16:30", "20:45", "5'20''"], ["20:45", "21:15", "7'15''"], ["21:15", "22:30", "8'10''"], ["22:30", "01:05", "9'20''"]],
    holiday: [["06:30", "12:00", "8'10''"], ["12:00", "20:15", "7'20''"], ["20:15", "22:30", "8'10''"], ["22:30", "01:05", "9'20''"]],
  },
  Amarela: {
    weekday: [["06:30", "07:15", "7'15''"], ["07:15", "09:45", "4'50''"], ["09:45", "16:15", "7'55''"], ["16:15", "20:00", "5'20''"], ["20:00", "22:45", "7'45''"], ["22:45", "01:05", "9'00''"]],
    holiday: [["06:30", "12:00", "8'40''"], ["12:00", "01:05", "8'45''"]],
  },
  Verde: {
    weekday: [["06:30", "07:30", "6'25''"], ["07:30", "10:00", "5'10''"], ["10:00", "16:30", "5'50''"], ["16:30", "20:15", "5'05''"], ["20:15", "21:30", "5'40''"], ["21:30", "22:30", "6'25''"], ["22:30", "01:05", "9'20''"]],
    holiday: [["06:30", "22:30", "7'55''"], ["22:30", "01:05", "9'15''"]],
  },
  Vermelha: {
    weekday: [["06:30", "07:10", "9'45''"], ["07:10", "09:45", "6'00''"], ["09:45", "16:30", "7'05''"], ["16:30", "19:30", "6'00''"], ["19:30", "20:30", "7'05''"], ["20:30", "22:30", "8'10''"], ["22:30", "01:05", "9'45''"]],
    holiday: [["06:30", "12:00", "8'10''"], ["12:00", "20:15", "7'00''"], ["20:15", "22:15", "8'10''"], ["22:15", "01:05", "9'45''"]],
  },
};
let liveMapRefreshTimer = null;
let liveMapTickTimer = null;
let liveMapRequestId = 0;
const liveMapState = {
  loading: false,
  error: false,
  updatedAt: 0,
  projection: null,
  trains: [],
  selectedTrainId: "",
  followedTrainId: "",
  followedStationCode: "",
  followedTrainCentered: false,
  lineFilter: "all",
  zoom: 1,
};

const networkPathSegments = {
  lisbon: "lisboa",
  porto: "porto",
};

const pathSegmentNetworks = {
  lisboa: "lisbon",
  lisbon: "lisbon",
  porto: "porto",
};

const viewPathSegments = {
  homeView: "",
  journeyView: "viagem",
  linesView: "linhas",
  mapView: "mapa",
  aboutView: "sobre",
};

const pathSegmentViews = {
  viagem: "journeyView",
  journey: "journeyView",
  linhas: "linesView",
  lines: "linesView",
  mapa: "mapView",
  map: "mapView",
  sobre: "aboutView",
  about: "aboutView",
};

const copy = {
    aboutMenu: "Sobre",
    addFavorite: "Adicionar aos favoritos",
    addFavoriteAria: "Adicionar estação aos favoritos",
    accessibilityBoarding: "Embarque",
    accessibilityBoardingLisbon: "Rampa de acesso ao comboio disponível com apoio do operador.",
    accessibilityBoardingPorto: "Cais e veículos nivelados, sem degraus no embarque.",
    accessibilityFull: "Acessibilidade plena",
    accessibilityFullDescription: "Existe um percurso acessível entre a rua e os cais.",
    accessibilityInformation: "Informação",
    accessibilityInformationLisbon: "Sinalização visual e recursos de orientação na estação.",
    accessibilityInformationPorto: "Informação visual e sonora nos veículos e nas estações.",
    accessibilityLiftAvailability: "Operacionalidade dos elevadores",
    accessibilityLiftEquipment: "Equipamento",
    accessibilityLiftLocation: "Localização",
    accessibilityLiftLoading: "A consultar o estado atual...",
    accessibilityLiftNoData: "O operador não disponibiliza o estado dos elevadores em tempo real.",
    accessibilityLiftNone: "Esta estação não tem elevadores.",
    accessibilityLiftOperational: ({ operational, total }) => `${operational} de ${total} elevadores operacionais`,
    accessibilityLiftOutOfService: ({ count }) => `${count} fora de serviço`,
    accessibilityLiftState: "Estado",
    accessibilityLiftUnavailable: "Não foi possível consultar o estado atual dos elevadores.",
    accessibilityOutOfService: "Fora de serviço",
    accessibilityLimited: "Acessibilidade condicionada",
    accessibilityLimitedDescription: "Não existe um percurso contínuo sem escadas entre a rua e os cais.",
    accessibilityRoute: "Acesso aos cais",
    accessibilityRouteLisbon: "Elevadores ligam a rua, o átrio e os cais.",
    accessibilityRouteLisbonLimited: "Acesso feito por escadas e, quando disponível, escadas rolantes.",
    accessibilityRoutePorto: "Elevadores nas estações subterrâneas e rampas nas estações de superfície.",
    accessibilitySource: "Consultar informação oficial",
    accessibilityWarning: "O estado dos equipamentos pode mudar. Confirma elevadores e escadas antes da viagem.",
    apiFallbackNotice: "Não foi possível carregar tempos reais. A mostrar estimativas por horário/intervalo até a API oficial voltar a responder.",
    chooseStation: "Escolher estação",
    closeButton: "Fechar",
    destination: "Destino",
    direction: "Sentido",
    emptyNoTimes: "Sem tempos disponíveis para esta estação neste momento.",
    emptySelectStation: "Seleciona uma estação para veres os próximos comboios por destino.",
    estimated: "Estimado",
    estimatedBySchedule: "Estimativa por horário/intervalo",
    estimatedShowing: "A mostrar estimativas",
    favoriteRemove: "Remover dos favoritos",
    favoriteRemoveAria: "Remover estação dos favoritos",
    following: "Segundo Comboio",
    followTrain: "Seguir comboio",
    homeMenu: "Início",
    journeyAccessTitle: "Acessos recomendados",
    journeyArrival: "Chegada",
    journeyDeparture: "Partida",
    journeyDestinationPlaceOption: "Local",
    journeyDestinationStationOption: "Estação de metro",
    journeyDuration: ({ minutes }) => `${minutes} m`,
    journeyEntrance: "Entrada",
    journeyEntranceFallback: ({ station }) => `Usa o acesso principal da estação ${station}.`,
    journeyEstimated: "tempos estimados",
    journeyErrorDestination: "Não foi possível encontrar esse destino nesta rede.",
    journeyErrorStations: "Seleciona uma estação de início válida.",
    journeyErrorUnavailable: "Não foi possível encontrar uma ligação entre estas estações.",
    journeyExit: "Saída",
    journeyExitFallback: ({ station }) => `Segue a sinalização para a saída principal de ${station}.`,
    journeyExitMap: "Ver percurso pedonal no mapa",
    journeyEyebrow: "Planeador de viagem",
    journeyLocationLimitLisbon: "O planeador pesquisa apenas destinos na Área Metropolitana de Lisboa.",
    journeyLocationLimitPorto: "O planeador pesquisa apenas destinos na Área Metropolitana do Porto.",
    journeyLineDirection: ({ line, direction }) => `Linha ${line}, sentido ${direction}`,
    journeyLiveTimes: "tempos em tempo real",
    journeyMenu: "Viagem",
    journeyMixedTimes: "Tempo real e estimativas",
    journeyIntermediateTimesNote: "Estes tempos são previsões porque ainda falta algum tempo para chegares a esta estação. Serão atualizados automaticamente.",
    journeySearch: "Pesquisar viagem",
    journeyStations: ({ count }) => `${count} ${count === 1 ? "estação" : "estações"}`,
    journeySummary: ({ changes }) => changes === 0 ? "Sem transbordos" : `${changes} transbordo${changes === 1 ? "" : "s"}`,
    journeyTransfer: ({ station, line }) => `Transbordo em ${station} para a linha ${line}`,
    journeyWalkTo: ({ landmark }) => `Segue as indicações para ${landmark}.`,
    journeyWalkOnly: ({ station }) => `Já estás na estação mais conveniente: ${station}`,
    journeyWalkingDistance: ({ distance }) => `Cerca de ${distance} a pé até ao destino`,
    journeySearching: "A localizar destino...",
    journeyTransitFrom: ({ interfaceName }) => `A partir de ${interfaceName}, continua no próximo transporte público disponível.`,
    journeyTransitInterface: ({ connection }) => `Segue para ${connection}.`,
    journeyTransitLink: "Ver próximo transporte e horário",
    journeyTransitTitle: "Continuar em transportes públicos",
    journeyUntilInterface: ({ minutes, interfaceName }) => `${minutes} m até ${interfaceName}`,
    journeyFullTransitTitle: "Consultar o percurso completo",
    journeyFullTransitDescription: "Não existe uma ligação intermédia suficientemente segura para este destino. Consulta no Google Maps o melhor percurso desde a estação de início.",
    journeyFullTransitLink: "Ver percurso completo no Google Maps",
    journeyFullTransitMeta: "Sem interface recomendado automaticamente",
    journeyNextTrains: "Próximos metros",
    line: "Linha",
    linesMenu: "Linhas",
    liveTime: "Tempo real",
    locationDenied: "Permite a localização",
    locationSearching: "A procurar...",
    locationUnavailable: "Localização indisponível",
    mapMenu: "Mapa",
    nearestFound: ({ name, distance }) => `Estação mais próxima: ${name}, a cerca de ${distance}.`,
    next: "Próximo comboio",
    networkMapAria: "Mapa do metro em tempo real",
    networkMapEmpty: "Mapa indisponível para esta rede.",
    networkMapStationAria: ({ name }) => `Ver tempos de ${name}`,
    networkMapTitle: "Mapa em tempo real",
    networkMapLisbonOnly: "O mapa em tempo real está disponível apenas para o Metro de Lisboa.",
    networkMapLoading: "A carregar comboios em tempo real...",
    networkMapNoTrains: "Sem comboios em tempo real para mostrar neste momento.",
    networkMapUnavailable: "Não foi possível carregar os comboios em tempo real.",
    networkMapUpdated: ({ seconds }) => `Atualizado há ${seconds} s`,
    networkTrainAria: ({ line, direction }) => `Metro da linha ${line}, sentido ${direction}`,
    networkTrainDetails: "Detalhes do metro",
    networkTrainDirection: "Sentido",
    networkTrainLastUpdate: "Última atualização",
    networkTrainLine: "Linha",
    networkTrainNextStation: "Próxima estação",
    networkTrainSecondsAgo: ({ seconds }) => `${seconds} s`,
    noNearestStation: "Sem estação encontrada",
    noRealtimeData: "Sem dados reais",
    now: "Agora",
    openStationMaps: ({ name }) => `Abrir ${name} no Google Maps`,
    operational: "Operacional",
    portoEstimatedNotice: "O Metro do Porto está a usar horários estimados a partir de dados GTFS. Quando houver uma instância pública de tempo real, a app pode ligar a essa API.",
    prediction: ({ number }) => `Previsão ${number}`,
    realtimeTitle: "Tempos em tempo real",
    realtimeUnavailableNotice: "Sem dados em tempo real para esta estação neste momento. A mostrar tempos estimados por horário/intervalo.",
    serviceAlertEyebrow: "Aviso de circulação",
    statusDelayed: "Circulação com atrasos",
    statusInterrupted: "Circulação interrompida",
    stationPlaceholder: "Pesquisar ou escolher estação",
    statusAttention: "atenção à circulação",
    statusNormal: "circulação normal",
    someEstimatedNotice: "Alguns sentidos ainda não têm dados em tempo real. Esses tempos aparecem marcados como estimados e serão substituídos automaticamente quando a API oficial voltar a responder.",
    third: "Terceiro Comboio",
    updatedAt: ({ time }) => `Atualizado ${time}`,
};
