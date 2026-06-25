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
const defaultStationButton = document.querySelector("#defaultStationButton");
const themeColor = document.querySelector("#themeColor");
const favoritesCard = document.querySelector("#favoritesCard");
const favoriteToggle = document.querySelector("#favoriteToggle");
const favoritesList = document.querySelector("#favoritesList");
const languageToggle = document.querySelector("#languageToggle");
const languageToggleChoice = document.querySelector("#languageToggleChoice");
const languageToggleOutage = document.querySelector("#languageToggleOutage");
const themeToggleOutage = document.querySelector("#themeToggleOutage");
const networkSwitchOutage = document.querySelector("#networkSwitchOutage");
const outageLineStatus = document.querySelector("#outageLineStatus");
const outageUpdated = document.querySelector("#outageUpdated");
const networkMap = document.querySelector("#networkMap");
const networkMapTitle = document.querySelector("#networkMapTitle");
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
let currentLanguage = "pt";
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

const translations = {
  pt: {
    aboutMenu: "Sobre",
    aboutText1: "Este site foi criado para consultar rapidamente os próximos metros em Lisboa e no Porto, com uma interface simples e focada no essencial.",
    aboutText2: "Projeto independente, usando dados disponibilizados pelas APIs e fontes abertas dos operadores.",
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
    accessibilityTitle: "Acessibilidade",
    accessibilityWarning: "O estado dos equipamentos pode mudar. Confirma elevadores e escadas antes da viagem.",
    allLinesOutageText: "As quatro linhas do Metro de Lisboa estão fora de serviço neste momento. A pesquisa de estações fica indisponível até a circulação ser retomada.",
    allLinesOutageTitle: "Metro de Lisboa fora de serviço",
    apiFallbackNotice: "Não foi possível carregar tempos reais. A mostrar estimativas por horário/intervalo até a API oficial voltar a responder.",
    chooseStation: "Escolher estação",
    closeButton: "Fechar",
    createdBy: "Criado por Pedro Coelho",
    creatorTitle: "Criador do site",
    dataRealtime: "Dados em tempo real",
    destination: "Destino",
    direction: "Sentido",
    defaultStationButton: "Definir estação habitual",
    defaultStationEmpty: "Ainda não definida",
    defaultStationLabel: "Estação habitual",
    defaultStationSaved: ({ name }) => `${name} definida como estação habitual.`,
    emptyNoTimes: "Sem tempos disponíveis para esta estação neste momento.",
    emptySelectStation: "Seleciona uma estação para veres os próximos comboios por destino.",
    estimated: "Estimado",
    estimatedBySchedule: "Estimativa por horário/intervalo",
    estimatedShowing: "A mostrar estimativas",
    favoriteRemove: "Remover dos favoritos",
    favoriteRemoveAria: "Remover estação dos favoritos",
    favoritesTitle: "Favoritos",
    feedbackText: "Encontraste algum problema ou tens uma sugestão? Envia-me uma mensagem para ajudar a melhorar o site.",
    feedbackTitle: "Feedback",
    following: "Seguinte",
    followTrain: "Seguir comboio",
    homeMenu: "Início",
    homeTitle: "Próximos metros",
    journeyAccessTitle: "Acessos recomendados",
    journeyArrival: "Chegada",
    journeyDeparture: "Partida",
    journeyDestination: "Para onde vais?",
    journeyDestinationPlaceholder: "Local, morada ou ponto de interesse",
    journeyDestinationPlaceOption: "Local",
    journeyDestinationStationOption: "Estação de metro",
    journeyDirect: "Viagem direta",
    journeyDuration: ({ minutes }) => `${minutes} min`,
    journeyEntrance: "Entrada",
    journeyEntranceFallback: ({ station }) => `Usa o acesso principal da estação ${station}.`,
    journeyEstimated: "tempos estimados",
    journeyErrorDestination: "Não foi possível encontrar esse destino nesta rede.",
    journeyErrorStations: "Seleciona uma estação de início válida.",
    journeyErrorUnavailable: "Não foi possível encontrar uma ligação entre estas estações.",
    journeyExit: "Saída",
    journeyExitAttribution: "Saídas por",
    journeyExitFallback: ({ station }) => `Segue a sinalização para a saída principal de ${station}.`,
    journeyExitMap: "Ver percurso pedonal no mapa",
    journeyEyebrow: "Planeador de viagem",
    journeyGeocodeAttribution: "Pesquisa de locais por",
    journeyLocationLimitLisbon: "O planeador pesquisa apenas destinos na Área Metropolitana de Lisboa.",
    journeyLocationLimitPorto: "O planeador pesquisa apenas destinos na Área Metropolitana do Porto.",
    journeyLineDirection: ({ line, direction }) => `Linha ${line}, sentido ${direction}`,
    journeyLiveTimes: "tempos em tempo real",
    journeyMenu: "Viagem",
    journeyMixedTimes: "Tempo real e estimativas",
    journeyIntermediateTimesNote: "Estes tempos são previsões porque ainda falta algum tempo para chegares a esta estação. Serão atualizados automaticamente.",
    journeyOrigin: "Estação de início",
    journeyOriginPlaceholder: "Estação de partida",
    journeySearch: "Pesquisar viagem",
    journeyStations: ({ count }) => `${count} ${count === 1 ? "estação" : "estações"}`,
    journeySummary: ({ changes }) => changes === 0 ? "Sem transbordos" : `${changes} transbordo${changes === 1 ? "" : "s"}`,
    journeyTitle: "Pesquisa a tua viagem",
    journeyTransfer: ({ station, line }) => `Transbordo em ${station} para a linha ${line}`,
    journeyWalkTo: ({ landmark }) => `Segue as indicações para ${landmark}.`,
    journeyWalkOnly: ({ station }) => `Já estás na estação mais conveniente: ${station}`,
    journeyWalkingDistance: ({ distance }) => `Cerca de ${distance} a pé até ao destino`,
    journeySearching: "A localizar destino...",
    journeyTransitDescription: "O destino fica fora do alcance pedonal da rede de metro. Consulta o próximo comboio, autocarro ou barco no Google Maps.",
    journeyTransitFrom: ({ interfaceName }) => `A partir de ${interfaceName}, continua no próximo transporte público disponível.`,
    journeyTransitInterface: ({ connection }) => `Segue para ${connection}.`,
    journeyTransitLink: "Ver próximo transporte e horário",
    journeyTransitTitle: "Continuar em transportes públicos",
    journeyUntilInterface: ({ minutes, interfaceName }) => `${minutes} min até ${interfaceName}`,
    journeyFullTransitTitle: "Consultar o percurso completo",
    journeyFullTransitDescription: "Não existe uma ligação intermédia suficientemente segura para este destino. Consulta no Google Maps o melhor percurso desde a estação de início.",
    journeyFullTransitLink: "Ver percurso completo no Google Maps",
    journeyFullTransitMeta: "Sem interface recomendado automaticamente",
    journeyNextTrains: "Próximos metros",
    journeyTrainIn: ({ wait }) => `Próximo metro em ${wait}`,
    languageAria: "Mudar para inglês",
    languageButton: "EN",
    line: "Linha",
    linesMenu: "Linhas",
    linesTitle: "Linhas",
    lisbonOptionMeta: "Tempos reais e estimativas",
    liveTime: "Tempo real",
    locationDenied: "Permite a localização",
    locationSearching: "A procurar...",
    locationTitle: "Localização",
    locationUnavailable: "Localização indisponível",
    logoutButton: "Terminar sessão",
    mainMenuAria: "Menu principal",
    mapMenu: "Mapa",
    mapTitle: "Mapa da estação selecionada",
    nearestButton: "Usar estação mais próxima",
    nearestFound: ({ name, distance }) => `Estação mais próxima: ${name}, a cerca de ${distance}.`,
    networkChoiceTitle: "Escolhe a rede",
    networkMapAria: "Mapa do metro em tempo real",
    networkMapEmpty: "Mapa indisponível para esta rede.",
    networkMapEyebrow: "Mapa da rede",
    networkMapStationAria: ({ name }) => `Ver tempos de ${name}`,
    networkMapTitle: "Mapa em tempo real",
    networkMapLisbonOnly: "O mapa em tempo real está disponível apenas para o Metro de Lisboa.",
    networkMapLoading: "A carregar comboios em tempo real...",
    networkMapNoTrains: "Sem comboios em tempo real para mostrar neste momento.",
    networkMapUnavailable: "Não foi possível carregar os comboios em tempo real.",
    networkMapUpdated: ({ seconds }) => `Atualizado há ${seconds} seg`,
    networkTrainAria: ({ line, direction }) => `Metro da linha ${line}, sentido ${direction}`,
    networkTrainDetails: "Detalhes do metro",
    networkTrainDirection: "Sentido",
    networkTrainLastUpdate: "Última atualização",
    networkTrainLine: "Linha",
    networkTrainNextStation: "Próxima estação",
    networkTrainSecondsAgo: ({ seconds }) => `${seconds} seg`,
    networkStatus: "Estado da rede",
    noNearestStation: "Sem estação encontrada",
    noRealtimeData: "Sem dados reais",
    now: "Agora",
    openMaps: "Abrir no Google Maps",
    openStationMaps: ({ name }) => `Abrir ${name} no Google Maps`,
    operational: "Operacional",
    portoEstimatedNotice: "O Metro do Porto está a usar horários estimados a partir de dados GTFS. Quando houver uma instância pública de tempo real, a app pode ligar a essa API.",
    portoOptionMeta: "Horários estimados",
    prediction: ({ number }) => `Previsão ${number}`,
    realtimeTitle: "Tempos em tempo real",
    realtimeUnavailableNotice: "Sem dados em tempo real para esta estação neste momento. A mostrar tempos estimados por horário/intervalo.",
    realDataAt: ({ time }) => `Dados reais das ${time}`,
    refreshButton: "Atualizar",
    serviceAlertEyebrow: "Aviso de circulação",
    serviceAlertTitle: "Há linhas condicionadas",
    statusDelayed: "Circulação com atrasos",
    statusInterrupted: "Circulação interrompida",
    stationLabel: "Estação",
    stationPlaceholder: "Pesquisar ou escolher estação",
    statusAttention: "atenção à circulação",
    statusNormal: "circulação normal",
    switchNetwork: "Mudar metro",
    someEstimatedNotice: "Alguns sentidos ainda não têm dados em tempo real. Esses tempos aparecem marcados como estimados e serão substituídos automaticamente quando a API oficial voltar a responder.",
    third: "A seguir",
    timesTitle: "Tempos",
    updatedAt: ({ time }) => `Atualizado ${time}`,
    understoodButton: "Entendi",
  },
  en: {
    aboutMenu: "About",
    aboutText1: "This site was created to quickly check the next metro arrivals in Lisbon and Porto, with a simple interface focused on what matters.",
    aboutText2: "Independent project using data made available by operator APIs and open sources.",
    addFavorite: "Add to favorites",
    addFavoriteAria: "Add station to favorites",
    accessibilityBoarding: "Boarding",
    accessibilityBoardingLisbon: "A boarding ramp is available with operator assistance.",
    accessibilityBoardingPorto: "Platforms and vehicles are level, with step-free boarding.",
    accessibilityFull: "Fully accessible",
    accessibilityFullDescription: "An accessible route is available between street level and the platforms.",
    accessibilityInformation: "Information",
    accessibilityInformationLisbon: "Visual signage and orientation resources are available at the station.",
    accessibilityInformationPorto: "Visual and audio information is available in vehicles and stations.",
    accessibilityLiftAvailability: "Lift availability",
    accessibilityLiftEquipment: "Equipment",
    accessibilityLiftLocation: "Location",
    accessibilityLiftLoading: "Checking current status...",
    accessibilityLiftNoData: "The operator does not provide real-time lift status.",
    accessibilityLiftNone: "This station has no lifts.",
    accessibilityLiftOperational: ({ operational, total }) => `${operational} of ${total} lifts operational`,
    accessibilityLiftOutOfService: ({ count }) => `${count} out of service`,
    accessibilityLiftState: "Status",
    accessibilityLiftUnavailable: "Current lift status could not be loaded.",
    accessibilityOutOfService: "Out of service",
    accessibilityLimited: "Limited accessibility",
    accessibilityLimitedDescription: "There is no continuous step-free route between street level and the platforms.",
    accessibilityRoute: "Platform access",
    accessibilityRouteLisbon: "Lifts connect street level, the concourse and the platforms.",
    accessibilityRouteLisbonLimited: "Access is by stairs and, where available, escalators.",
    accessibilityRoutePorto: "Lifts at underground stations and ramps at surface stations.",
    accessibilitySource: "View official information",
    accessibilityTitle: "Accessibility",
    accessibilityWarning: "Equipment status can change. Check lifts and escalators before travelling.",
    allLinesOutageText: "All four Lisbon Metro lines are currently out of service. Station search is unavailable until service resumes.",
    allLinesOutageTitle: "Lisbon Metro out of service",
    apiFallbackNotice: "Real-time arrivals could not be loaded. Showing schedule/headway estimates until the official API responds again.",
    chooseStation: "Choose station",
    closeButton: "Close",
    createdBy: "Created by Pedro Coelho",
    creatorTitle: "Site creator",
    dataRealtime: "Real-time data",
    destination: "Destination",
    direction: "Direction",
    defaultStationButton: "Set usual station",
    defaultStationEmpty: "Not set yet",
    defaultStationLabel: "Usual station",
    defaultStationSaved: ({ name }) => `${name} set as your usual station.`,
    emptyNoTimes: "No arrivals are available for this station right now.",
    emptySelectStation: "Select a station to see the next trains by destination.",
    estimated: "Estimated",
    estimatedBySchedule: "Schedule/headway estimate",
    estimatedShowing: "Showing estimates",
    favoriteRemove: "Remove from favorites",
    favoriteRemoveAria: "Remove station from favorites",
    favoritesTitle: "Favorites",
    feedbackText: "Found a problem or have a suggestion? Send me a message to help improve the site.",
    feedbackTitle: "Feedback",
    following: "Following",
    followTrain: "Follow train",
    homeMenu: "Home",
    homeTitle: "Next metros",
    journeyAccessTitle: "Recommended access",
    journeyArrival: "Arrival",
    journeyDeparture: "Departure",
    journeyDestination: "Where are you going?",
    journeyDestinationPlaceholder: "Place, address or point of interest",
    journeyDestinationPlaceOption: "Place",
    journeyDestinationStationOption: "Metro station",
    journeyDirect: "Direct journey",
    journeyDuration: ({ minutes }) => `${minutes} min`,
    journeyEntrance: "Entrance",
    journeyEntranceFallback: ({ station }) => `Use the main entrance at ${station} station.`,
    journeyEstimated: "estimated times",
    journeyErrorDestination: "That destination could not be found in this network.",
    journeyErrorStations: "Select a valid origin station.",
    journeyErrorUnavailable: "No connection could be found between these stations.",
    journeyExit: "Exit",
    journeyExitAttribution: "Exit data by",
    journeyExitFallback: ({ station }) => `Follow signs for the main exit at ${station}.`,
    journeyExitMap: "View walking directions",
    journeyEyebrow: "Journey planner",
    journeyGeocodeAttribution: "Place search by",
    journeyLocationLimitLisbon: "The planner only searches for destinations in the Lisbon Metropolitan Area.",
    journeyLocationLimitPorto: "The planner only searches for destinations in the Porto Metropolitan Area.",
    journeyLineDirection: ({ line, direction }) => `Line ${line}, towards ${direction}`,
    journeyLiveTimes: "real-time arrivals",
    journeyMenu: "Journey",
    journeyMixedTimes: "Real time and estimates",
    journeyIntermediateTimesNote: "These times are forecasts because you are still some time away from this station. They will update automatically.",
    journeyOrigin: "Origin station",
    journeyOriginPlaceholder: "Departure station",
    journeySearch: "Plan journey",
    journeyStations: ({ count }) => `${count} ${count === 1 ? "station" : "stations"}`,
    journeySummary: ({ changes }) => changes === 0 ? "No changes" : `${changes} change${changes === 1 ? "" : "s"}`,
    journeyTitle: "Plan your journey",
    journeyTransfer: ({ station, line }) => `Change at ${station} to line ${line}`,
    journeyWalkTo: ({ landmark }) => `Follow signs towards ${landmark}.`,
    journeyWalkOnly: ({ station }) => `You are already at the most convenient station: ${station}`,
    journeyWalkingDistance: ({ distance }) => `About ${distance} on foot to your destination`,
    journeySearching: "Locating destination...",
    journeyTransitDescription: "The destination is outside walking distance of the metro network. Check the next train, bus or ferry in Google Maps.",
    journeyTransitFrom: ({ interfaceName }) => `From ${interfaceName}, continue on the next available public transport service.`,
    journeyTransitInterface: ({ connection }) => `Follow signs for the ${connection}.`,
    journeyTransitLink: "View next transport and time",
    journeyTransitTitle: "Continue by public transport",
    journeyUntilInterface: ({ minutes, interfaceName }) => `${minutes} min to ${interfaceName}`,
    journeyFullTransitTitle: "Check the complete route",
    journeyFullTransitDescription: "There is no sufficiently reliable interchange recommendation for this destination. Check the best route from the starting station in Google Maps.",
    journeyFullTransitLink: "View complete route in Google Maps",
    journeyFullTransitMeta: "No interchange recommended automatically",
    journeyNextTrains: "Next metros",
    journeyTrainIn: ({ wait }) => `Next metro in ${wait}`,
    languageAria: "Switch to Portuguese",
    languageButton: "PT",
    line: "Line",
    linesMenu: "Lines",
    linesTitle: "Lines",
    lisbonOptionMeta: "Real-time arrivals and estimates",
    liveTime: "Real time",
    locationDenied: "Allow location access",
    locationSearching: "Searching...",
    locationTitle: "Location",
    locationUnavailable: "Location unavailable",
    logoutButton: "Sign out",
    mainMenuAria: "Main menu",
    mapMenu: "Map",
    mapTitle: "Selected station map",
    nearestButton: "Use nearest station",
    nearestFound: ({ name, distance }) => `Nearest station: ${name}, about ${distance} away.`,
    networkChoiceTitle: "Choose network",
    networkMapAria: "Live metro map",
    networkMapEmpty: "Map unavailable for this network.",
    networkMapEyebrow: "Network map",
    networkMapStationAria: ({ name }) => `View arrivals for ${name}`,
    networkMapTitle: "Live map",
    networkMapLisbonOnly: "The live map is available only for Lisbon Metro.",
    networkMapLoading: "Loading live trains...",
    networkMapNoTrains: "No live trains to show right now.",
    networkMapUnavailable: "Live trains could not be loaded.",
    networkMapUpdated: ({ seconds }) => `Updated ${seconds} sec ago`,
    networkTrainAria: ({ line, direction }) => `Line ${line} train toward ${direction}`,
    networkTrainDetails: "Train details",
    networkTrainDirection: "Direction",
    networkTrainLastUpdate: "Last update",
    networkTrainLine: "Line",
    networkTrainNextStation: "Next station",
    networkTrainSecondsAgo: ({ seconds }) => `${seconds} sec`,
    networkStatus: "Network status",
    noNearestStation: "No station found",
    noRealtimeData: "No real-time data",
    now: "Now",
    openMaps: "Open in Google Maps",
    openStationMaps: ({ name }) => `Open ${name} in Google Maps`,
    operational: "Operational",
    portoEstimatedNotice: "Metro do Porto is using estimates from local GTFS data. When a public real-time feed is available, the app can connect to that API.",
    portoOptionMeta: "Estimated schedules",
    prediction: ({ number }) => `Prediction ${number}`,
    realtimeTitle: "Real-time arrivals",
    realtimeUnavailableNotice: "No real-time data is available for this station right now. Showing schedule/headway estimates.",
    realDataAt: ({ time }) => `Real data at ${time}`,
    refreshButton: "Refresh",
    serviceAlertEyebrow: "Service alert",
    serviceAlertTitle: "Some lines are disrupted",
    statusDelayed: "Service with delays",
    statusInterrupted: "Service interrupted",
    stationLabel: "Station",
    stationPlaceholder: "Search or choose station",
    statusAttention: "check service status",
    statusNormal: "normal service",
    switchNetwork: "Change metro",
    someEstimatedNotice: "Some directions still do not have real-time data. These arrivals are marked as estimated and will be replaced automatically when the official API responds again.",
    third: "After that",
    timesTitle: "Arrivals",
    updatedAt: ({ time }) => `Updated ${time}`,
    understoodButton: "Got it",
  },
};

function t(key, params = {}) {
  const value = translations[currentLanguage]?.[key] ?? translations.pt[key] ?? key;
  return typeof value === "function" ? value(params) : value;
}

function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function stationMatchKey(value) {
  return normalizeText(value).replace(/[^a-z0-9]/g, "");
}

function slugify(value) {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function stationSlug(station, networkId = activeNetwork?.id || "lisbon") {
  const config = networkConfigs[networkId] || networkConfigs.lisbon;
  const baseSlug = slugify(station.name);
  const duplicate = config.stations.some((item) => item.code !== station.code && slugify(item.name) === baseSlug);

  return duplicate ? `${baseSlug}-${slugify(station.code)}` : baseSlug;
}

function stationFromSlug(networkId, slug) {
  const config = networkConfigs[networkId] || networkConfigs.lisbon;
  const normalizedSlug = slugify(slug || "");

  return config.stations.find((station) => {
    return stationSlug(station, networkId) === normalizedSlug || slugify(station.code) === normalizedSlug;
  }) || null;
}

function networkBasePath(networkId = activeNetwork?.id || "lisbon") {
  return `/${networkPathSegments[networkId] || networkPathSegments.lisbon}`;
}

function pathForRoute({ networkId = activeNetwork?.id || "lisbon", viewId = "homeView", station = null } = {}) {
  const base = networkBasePath(networkId);

  if (station) return `${base}/estacoes/${stationSlug(station, networkId)}`;

  const viewSegment = viewPathSegments[viewId] || "";
  return viewSegment ? `${base}/${viewSegment}` : base;
}

function followTrainIdFromSearch(search = window.location.search) {
  return String(new URLSearchParams(search).get("comboio") || "").trim();
}

function followStationCodeFromSearch(search = window.location.search) {
  return String(new URLSearchParams(search).get("estacao") || "").trim().toUpperCase();
}

function mapPathForTrain(trainId, networkId = activeNetwork?.id || "lisbon", stationCode = "") {
  const path = pathForRoute({ networkId, viewId: "mapView" });
  if (!trainId) return path;

  const params = new URLSearchParams({ comboio: trainId });
  if (stationCode) params.set("estacao", stationCode);
  return `${path}?${params.toString()}`;
}

function parseRoute(pathname = window.location.pathname, search = window.location.search) {
  const segments = pathname.split("/").filter(Boolean).map((segment) => decodeURIComponent(segment).toLowerCase());
  const networkId = pathSegmentNetworks[segments[0]];
  const followTrainId = followTrainIdFromSearch(search);
  const followStationCode = followStationCodeFromSearch(search);

  if (!segments.length) return { type: "choice" };
  if (!networkId) return { type: "choice" };

  if (!segments[1]) return { type: "view", networkId, viewId: "homeView", followTrainId, followStationCode };
  if (segments[1] === "estacoes" || segments[1] === "stations") {
    return {
      type: "station",
      networkId,
      followTrainId,
      followStationCode,
      station: stationFromSlug(networkId, segments.slice(2).join("-")),
    };
  }

  return {
    type: "view",
    networkId,
    followTrainId,
    followStationCode,
    viewId: pathSegmentViews[segments[1]] || "homeView",
  };
}

function replaceUrl(path) {
  if (`${window.location.pathname}${window.location.search}` !== path) {
    window.history.replaceState(null, "", path);
  }
}

function pushUrl(path) {
  if (isApplyingRoute || `${window.location.pathname}${window.location.search}` === path) return;
  window.history.pushState(null, "", path);
}

function updateDocumentTitle() {
  const networkLabel = activeNetwork?.label || "MetroLiveTime";
  const activeViewId = document.querySelector(".view.active")?.id || "homeView";

  if (selectedStation) {
    document.title = `${selectedStation.name} - ${networkLabel} | MetroLiveTime`;
    return;
  }

  const labels = {
    homeView: t("homeMenu"),
    journeyView: t("journeyMenu"),
    linesView: t("linesMenu"),
    mapView: t("mapMenu"),
    aboutView: t("aboutMenu"),
    outageView: t("serviceAlertEyebrow"),
  };
  document.title = activeNetwork ? `${labels[activeViewId] || "MetroLiveTime"} - ${networkLabel}` : "MetroLiveTime";
}

function updateMenuLinks() {
  const networkId = activeNetwork?.id || "lisbon";

  menuItems.forEach((item) => {
    item.href = pathForRoute({ networkId, viewId: item.dataset.view });
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function preferredLanguage() {
  const stored = window.localStorage.getItem("metro-language");
  if (stored === "pt" || stored === "en") return stored;
  return document.documentElement.lang === "en" ? "en" : "pt";
}

function applyTranslatedDom() {
  document.documentElement.lang = currentLanguage === "en" ? "en" : "pt";

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((element) => {
    element.dataset.i18nAttr.split(",").forEach((pair) => {
      const [attribute, key] = pair.split(":").map((part) => part.trim());
      if (attribute && key) element.setAttribute(attribute, t(key));
    });
  });

  [languageToggle, languageToggleChoice, languageToggleOutage].forEach((button) => {
    if (!button) return;
    button.dataset.language = currentLanguage;
    button.innerHTML = "<span>PT</span><span>EN</span>";
    button.setAttribute("aria-label", t("languageAria"));
    button.title = t("languageAria");
  });

  nearestButtonLabel = t("nearestButton");
  if (!nearestButton.disabled) nearestButton.textContent = nearestButtonLabel;
}

function updateNetworkSpecificCopy() {
  if (!journeyLocationLimit) return;
  journeyLocationLimit.textContent = t(
    activeNetwork?.id === "porto" ? "journeyLocationLimitPorto" : "journeyLocationLimitLisbon",
  );
}

function setLanguage(language, { persist = true } = {}) {
  currentLanguage = language === "en" ? "en" : "pt";
  if (persist) window.localStorage.setItem("metro-language", currentLanguage);
  applyTranslatedDom();
  updateNetworkSpecificCopy();
  setTheme(document.documentElement.dataset.theme || preferredTheme(), { persist: false });

  if (activeNetwork) {
    renderStationOptions();
    renderJourneyStationOptions();
    renderFavorites();
    renderNetworkMap();
    if (!journeyDestinationOptions.hidden && journeyDestinationSuggestions.length) {
      renderJourneyDestinationSuggestions(journeyDestinationSuggestions);
    }
    loadLineStatus();
    if (currentJourney) renderJourney(currentJourney);
  }

  if (selectedStation) {
    selectedName.textContent = selectedStation.name;
    updateLocation(selectedStation);
    updateAccessibility(selectedStation);
    loadStation();
  } else {
    resetSelectionText();
  }

  updateDocumentTitle();
}

function validStationCode(networkId, code) {
  const config = networkConfigs[networkId] || networkConfigs.lisbon;
  return Boolean(code && config.stations.some((station) => station.code === code));
}

function resetSelectionText() {
  selectedLine.textContent = "";
  selectedLine.setAttribute("aria-label", t("chooseStation"));
  selectedName.textContent = t("realtimeTitle");
  trains.className = "trains empty";
  trains.innerHTML = `<p>${t("emptySelectStation")}</p>`;
  lastUpdated.textContent = t("chooseStation");
}

function favoriteStorageKey() {
  return localFavoriteStorageKey(activeNetwork?.id || "lisbon");
}

function localFavoriteStorageKey(networkId) {
  return `metro-favorite-stations-${networkId}`;
}

function defaultStationStorageKey(networkId = activeNetwork?.id || "lisbon") {
  return `metro-default-station-${networkId}`;
}

function loadFavoriteCodes(key, availableStations = stations) {
  try {
    const stored = JSON.parse(window.localStorage.getItem(key) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((code) => availableStations.some((station) => station.code === code));
  } catch {
    return [];
  }
}

function defaultStationName() {
  if (!activeNetwork) return "";
  const code = window.localStorage.getItem(defaultStationStorageKey(activeNetwork.id));
  return stations.find((station) => station.code === code)?.name || "";
}

function selectDefaultStation() {
  if (!activeNetwork) return;

  const defaultStationCode = window.localStorage.getItem(defaultStationStorageKey(activeNetwork.id));
  if (defaultStationCode && stations.some((station) => station.code === defaultStationCode)) {
    selectStation(defaultStationCode);
  }
}

function saveDefaultStation() {
  if (!selectedStation || !activeNetwork) return;

  window.localStorage.setItem(defaultStationStorageKey(activeNetwork.id), selectedStation.code);
  setNotice(t("defaultStationSaved", { name: selectedStation.name }));
}

function applyNetworkConfig(networkId) {
  const config = networkConfigs[networkId] || networkConfigs.lisbon;

  activeNetwork = config;
  stations = config.stations;
  lineClass = config.lineClass;
  stationCoordinates = config.coordinates;
  lineRoutes = config.lineRoutes;
  lineTerminals = config.lineTerminals;
  lineHeadwayMinutes = config.lineHeadwayMinutes;
  stationNamesByCode = Object.fromEntries(stations.map((station) => [station.code, station.name]));
  favoriteStations = loadFavoriteStations();
  selectedStation = null;
  currentJourney = null;
  serviceAlertShown = false;
  serviceAlert.hidden = true;
  appShell.classList.remove("outage-mode");
  applyAutomaticTheme();
  updateMenuLinks();

  if (refreshTimer) window.clearInterval(refreshTimer);
  refreshTimer = null;
  if (journeyRefreshTimer) window.clearInterval(journeyRefreshTimer);
  journeyRefreshTimer = null;
  stopLiveMapPolling({ clearState: true });

  networkEyebrow.textContent = config.label;
  updateNetworkSpecificCopy();
  selectedLine.textContent = "";
  selectedLine.setAttribute("aria-label", t("chooseStation"));
  selectedName.textContent = t("realtimeTitle");
  stationSearch.value = "";
  stationSearch.placeholder = t("stationPlaceholder");
  stationSelect.value = "";
  journeyOrigin.value = "";
  journeyDestination.value = "";
  cancelJourneyDestinationSuggestions();
  journeyDestinationSelection = null;
  journeyError.hidden = true;
  journeyResults.hidden = true;
  locationCard.hidden = true;
  timesCard.hidden = true;
  accessibilityCard.hidden = true;
  defaultStationButton.disabled = true;
  results.classList.remove("visible");
  trains.className = "trains empty";
  trains.innerHTML = `<p>${t("emptySelectStation")}</p>`;
  setNotice("");
  syncDot.classList.remove("ok", "estimated");
  lastUpdated.textContent = t("chooseStation");
  renderStationOptions();
  renderJourneyStationOptions();
  renderFavorites();
  renderNetworkMap();
  updateDocumentTitle();
  return loadLineStatus();
}

async function selectNetwork(networkId, { updateHistory = true, selectDefault = true } = {}) {
  const lineStatusLoad = applyNetworkConfig(networkId);
  await lineStatusLoad;

  networkChoice.hidden = true;
  appShell.hidden = false;

  if (appShell.classList.contains("outage-mode")) return;

  activateView("homeView", { clearStation: true, updateHistory: false });
  if (updateHistory) pushUrl(pathForRoute({ networkId, viewId: "homeView" }));
  if (selectDefault) selectDefaultStation();
}

function showNetworkChoice({ updateHistory = true } = {}) {
  clearFullServiceOutage();
  appShell.hidden = true;
  networkChoice.hidden = false;
  selectedStation = null;
  updateDocumentTitle();
  if (updateHistory) pushUrl("/");
}

async function applyRoute(route = parseRoute()) {
  isApplyingRoute = true;

  try {
    if (route.type === "choice") {
      showNetworkChoice({ updateHistory: false });
      if (window.location.pathname !== "/") replaceUrl("/");
      return;
    }

    const lineStatusLoad = applyNetworkConfig(route.networkId);
    await lineStatusLoad;

    networkChoice.hidden = true;
    appShell.hidden = false;

    if (appShell.classList.contains("outage-mode")) return;

    if (route.type === "station") {
      if (!route.station) {
        activateView("homeView", { clearStation: true, updateHistory: false });
        replaceUrl(pathForRoute({ networkId: route.networkId, viewId: "homeView" }));
        return;
      }

      activateView("homeView", { clearStation: false, updateHistory: false });
      selectStation(route.station.code, { updateHistory: false });
      replaceUrl(pathForRoute({ networkId: route.networkId, station: route.station }));
      return;
    }

    if (route.viewId === "mapView" && route.followTrainId) {
      liveMapState.followedTrainId = route.followTrainId;
      liveMapState.followedStationCode = route.followStationCode || "";
      liveMapState.selectedTrainId = route.followTrainId;
      liveMapState.followedTrainCentered = false;
    }

    activateView(route.viewId, { clearStation: true, updateHistory: false });
    replaceUrl(route.viewId === "mapView" && route.followTrainId
      ? mapPathForTrain(route.followTrainId, route.networkId, route.followStationCode)
      : pathForRoute({ networkId: route.networkId, viewId: route.viewId }));
  } finally {
    isApplyingRoute = false;
  }
}

function loadFavoriteStations() {
  return loadFavoriteCodes(favoriteStorageKey());
}

function saveFavoriteStations() {
  window.localStorage.setItem(favoriteStorageKey(), JSON.stringify(favoriteStations));
}

function renderFavorites() {
  favoritesCard.hidden = !selectedStation && favoriteStations.length === 0;

  const selectedIsFavorite = Boolean(selectedStation && favoriteStations.includes(selectedStation.code));
  favoriteToggle.classList.toggle("active", selectedIsFavorite);
  favoriteToggle.textContent = selectedIsFavorite ? "★" : "☆";
  favoriteToggle.disabled = !selectedStation;
  favoriteToggle.title = selectedIsFavorite ? t("favoriteRemove") : t("addFavorite");
  favoriteToggle.setAttribute(
    "aria-label",
    selectedIsFavorite ? t("favoriteRemoveAria") : t("addFavoriteAria"),
  );

  favoritesList.innerHTML = favoriteStations
    .map((code) => {
      const station = stations.find((item) => item.code === code);
      if (!station) return "";
      const isActive = selectedStation?.code === station.code;
      return `
        <button class="favorite-item${isActive ? " active" : ""}" type="button" data-station="${station.code}">
          ${station.name}
        </button>
      `;
    })
    .join("");
}

function toggleSelectedFavorite() {
  if (!selectedStation) return;

  if (favoriteStations.includes(selectedStation.code)) {
    favoriteStations = favoriteStations.filter((code) => code !== selectedStation.code);
  } else {
    favoriteStations = [...favoriteStations, selectedStation.code];
  }

  saveFavoriteStations();
  renderFavorites();
}

function preferredTheme() {
  const stored = window.localStorage.getItem("metro-theme");
  if (stored === "dark" || stored === "light") return stored;
  return daylightTheme();
}

function dayOfYear(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const today = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.floor((today - start) / 86400000);
}

function isDaylight(date = new Date(), coordinates = networkConfigs.lisbon.sunlightCoordinates) {
  const [latitude, longitude] = coordinates;
  const radians = Math.PI / 180;
  const minutesUtc = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  const gamma = (2 * Math.PI / 365) * (dayOfYear(date) - 1 + ((minutesUtc / 60) - 12) / 24);
  const equationOfTime = 229.18 * (
    0.000075
    + 0.001868 * Math.cos(gamma)
    - 0.032077 * Math.sin(gamma)
    - 0.014615 * Math.cos(2 * gamma)
    - 0.040849 * Math.sin(2 * gamma)
  );
  const solarDeclination = 0.006918
    - 0.399912 * Math.cos(gamma)
    + 0.070257 * Math.sin(gamma)
    - 0.006758 * Math.cos(2 * gamma)
    + 0.000907 * Math.sin(2 * gamma)
    - 0.002697 * Math.cos(3 * gamma)
    + 0.00148 * Math.sin(3 * gamma);
  const trueSolarMinutes = (minutesUtc + equationOfTime + 4 * longitude + 1440) % 1440;
  const hourAngle = (trueSolarMinutes / 4 - 180) * radians;
  const latitudeRadians = latitude * radians;
  const solarElevation = Math.asin(
    Math.sin(latitudeRadians) * Math.sin(solarDeclination)
    + Math.cos(latitudeRadians) * Math.cos(solarDeclination) * Math.cos(hourAngle),
  ) / radians;

  return solarElevation > -0.833;
}

function daylightTheme() {
  const coordinates = activeNetwork?.sunlightCoordinates || networkConfigs.lisbon.sunlightCoordinates;
  return isDaylight(new Date(), coordinates) ? "light" : "dark";
}

function applyAutomaticTheme() {
  const stored = window.localStorage.getItem("metro-theme");
  if (stored === "dark" || stored === "light") return;
  setTheme(daylightTheme(), { persist: false });
}

function setTheme(theme, { persist = true } = {}) {
  const nextTheme = theme === "dark" ? "dark" : "light";
  if (document.activeElement?.matches?.("#stationSearch, #stationSelect")) {
    document.activeElement.blur();
  }
  document.documentElement.dataset.theme = nextTheme;
  document.documentElement.style.colorScheme = nextTheme;
  [stationSearch, stationSelect].forEach((control) => {
    if (control) control.style.colorScheme = nextTheme;
  });
  if (persist) window.localStorage.setItem("metro-theme", nextTheme);
  const lightLabel = currentLanguage === "en" ? "Light mode" : "Modo claro";
  const darkLabel = currentLanguage === "en" ? "Dark mode" : "Modo escuro";
  [themeToggle, themeToggleOutage].forEach((button) => {
    if (!button) return;
    button.textContent = nextTheme === "dark" ? "☀" : "☾";
    button.title = nextTheme === "dark" ? lightLabel : darkLabel;
    button.setAttribute("aria-label", nextTheme === "dark"
      ? (currentLanguage === "en" ? "Enable light mode" : "Ativar modo claro")
      : (currentLanguage === "en" ? "Enable dark mode" : "Ativar modo escuro"));
  });
  themeColor.content = nextTheme === "dark" ? "#030507" : "#f5f7f8";
}

function distanceInMeters(origin, destination) {
  const [lat1, lon1] = origin.map((value) => value * Math.PI / 180);
  const [lat2, lon2] = destination.map((value) => value * Math.PI / 180);
  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters) {
  if (meters >= 1000) {
    const value = (meters / 1000).toFixed(1);
    return `${currentLanguage === "en" ? value : value.replace(".", ",")} km`;
  }
  return `${Math.round(meters)} m`;
}

function setNearestButtonState(label, disabled = false) {
  nearestButton.textContent = label;
  nearestButton.disabled = disabled;
}

function resetNearestButtonSoon() {
  window.setTimeout(() => {
    setNearestButtonState(nearestButtonLabel);
  }, 2800);
}

function nearestStationFromPosition(position) {
  const userCoordinates = [position.coords.latitude, position.coords.longitude];

  return stations
    .map((station) => {
      const coordinates = stationCoordinates[station.code];
      return {
        station,
        distance: coordinates ? distanceInMeters(userCoordinates, coordinates) : null,
      };
    })
    .filter((entry) => Number.isFinite(entry.distance))
    .sort((a, b) => a.distance - b.distance)[0] || null;
}

function useNearestStation() {
  if (!navigator.geolocation) {
    setNearestButtonState(t("locationUnavailable"));
    resetNearestButtonSoon();
    return;
  }

  setNearestButtonState(t("locationSearching"), true);
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const nearest = nearestStationFromPosition(position);

      if (!nearest) {
        setNearestButtonState(t("noNearestStation"));
        resetNearestButtonSoon();
        return;
      }

      selectStation(nearest.station.code);
      setNotice(t("nearestFound", { name: nearest.station.name, distance: formatDistance(nearest.distance) }));
      setNearestButtonState(nearestButtonLabel);
    },
    () => {
      setNearestButtonState(t("locationDenied"));
      resetNearestButtonSoon();
    },
    {
      enableHighAccuracy: true,
      maximumAge: 60000,
      timeout: 10000,
    },
  );
}

function renderStationOptions() {
  stationOptions.innerHTML = stations
    .map((station) => `<option value="${station.name}"></option>`)
    .join("");
  stationSelect.innerHTML = [
    `<option value="">${t("chooseStation")}</option>`,
    ...stations.map((station) => `<option value="${station.code}">${station.name}</option>`),
  ].join("");
}

function renderJourneyStationOptions() {
  if (!journeyStationOptions) return;
  journeyStationOptions.innerHTML = stations
    .map((station) => `<option value="${escapeHtml(station.name)}"></option>`)
    .join("");
}

function renderSelectedLines(station) {
  selectedLine.setAttribute("aria-label", station.lines.join(" + "));
  selectedLine.innerHTML = station.lines
    .map((line) => `<span class="selected-line ${lineClass[line]}" title="${line}"></span>`)
    .join("");
}

function stationPointBounds(points) {
  return points.reduce((bounds, [, coordinates]) => {
    const [lat, lon] = coordinates;
    return {
      minLat: Math.min(bounds.minLat, lat),
      maxLat: Math.max(bounds.maxLat, lat),
      minLon: Math.min(bounds.minLon, lon),
      maxLon: Math.max(bounds.maxLon, lon),
    };
  }, {
    minLat: Infinity,
    maxLat: -Infinity,
    minLon: Infinity,
    maxLon: -Infinity,
  });
}

function mapWorldX(lon, zoom = LIVE_MAP_TILE_ZOOM) {
  return ((lon + 180) / 360) * LIVE_MAP_TILE_SIZE * 2 ** zoom;
}

function mapWorldY(lat, zoom = LIVE_MAP_TILE_ZOOM) {
  const sinLat = Math.sin(lat * Math.PI / 180);
  return (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * LIVE_MAP_TILE_SIZE * 2 ** zoom;
}

function mapProjection(points) {
  const bounds = stationPointBounds(points);
  const worldBounds = {
    minX: mapWorldX(bounds.minLon),
    maxX: mapWorldX(bounds.maxLon),
    minY: mapWorldY(bounds.maxLat),
    maxY: mapWorldY(bounds.minLat),
  };
  const worldRangeX = Math.max(worldBounds.maxX - worldBounds.minX, 1);
  const worldRangeY = Math.max(worldBounds.maxY - worldBounds.minY, 1);
  const width = 1240;
  const padding = 86;
  const scale = (width - padding * 2) / worldRangeX;
  const height = Math.max(780, Math.round(worldRangeY * scale + padding * 2));
  const minWorldX = worldBounds.minX - padding / scale;
  const minWorldY = worldBounds.minY - padding / scale;

  return {
    height,
    minWorldX,
    minWorldY,
    scale,
    tileZoom: LIVE_MAP_TILE_ZOOM,
    width,
    x: (lon) => (mapWorldX(lon) - minWorldX) * scale,
    y: (lat) => (mapWorldY(lat) - minWorldY) * scale,
  };
}

function renderMapTiles(projection) {
  const minTileX = Math.floor(projection.minWorldX / LIVE_MAP_TILE_SIZE);
  const maxTileX = Math.floor((projection.minWorldX + projection.width / projection.scale) / LIVE_MAP_TILE_SIZE);
  const minTileY = Math.floor(projection.minWorldY / LIVE_MAP_TILE_SIZE);
  const maxTileY = Math.floor((projection.minWorldY + projection.height / projection.scale) / LIVE_MAP_TILE_SIZE);
  const tileLimit = 2 ** projection.tileZoom;
  const tileSize = LIVE_MAP_TILE_SIZE * projection.scale;
  const tiles = [];

  for (let tileY = minTileY; tileY <= maxTileY; tileY += 1) {
    if (tileY < 0 || tileY >= tileLimit) continue;
    for (let tileX = minTileX; tileX <= maxTileX; tileX += 1) {
      const wrappedTileX = ((tileX % tileLimit) + tileLimit) % tileLimit;
      const x = (tileX * LIVE_MAP_TILE_SIZE - projection.minWorldX) * projection.scale;
      const y = (tileY * LIVE_MAP_TILE_SIZE - projection.minWorldY) * projection.scale;
      tiles.push(`<image class="network-map__tile" href="https://tile.openstreetmap.org/${projection.tileZoom}/${wrappedTileX}/${tileY}.png" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(tileSize + 0.5).toFixed(1)}" height="${(tileSize + 0.5).toFixed(1)}" preserveAspectRatio="none"></image>`);
    }
  }

  return tiles.join("");
}

function mapLinePoints(route, projection) {
  return route
    .map((code) => {
      const coordinates = stationCoordinates[code];
      return coordinates ? `${projection.x(coordinates[1]).toFixed(1)},${projection.y(coordinates[0]).toFixed(1)}` : "";
    })
    .filter(Boolean)
    .join(" ");
}

function liveMapEffectiveLineFilter() {
  if (liveMapState.followedTrainId) {
    const followedLine = liveMapState.followedTrainId.split("|")[0];
    return lineRoutes[followedLine] ? followedLine : liveMapState.lineFilter;
  }

  return liveMapState.lineFilter;
}

function liveMapLineMatches(line, filter = liveMapEffectiveLineFilter()) {
  return !filter || filter === "all" || line === filter;
}

function renderMapLineFilters() {
  const activeFilter = liveMapEffectiveLineFilter();
  const filters = [
    { id: "all", label: "Todos" },
    ...activeNetwork.statusLines
      .filter((line) => lineRoutes[line])
      .map((line) => ({ id: line, label: line })),
  ];

  return filters
    .map((filter) => {
      const active = activeFilter === filter.id;
      const lineDot = filter.id === "all"
        ? ""
        : `<span class="network-map__filter-dot ${lineClass[filter.id] || ""}" aria-hidden="true"></span>`;
      return `
        <button type="button" class="${active ? "active" : ""}" data-map-line-filter="${escapeHtml(filter.id)}" aria-pressed="${active ? "true" : "false"}">
          ${lineDot}<span>${escapeHtml(filter.label)}</span>
        </button>
      `;
    })
    .join("");
}

function renderMapRoutes(projection, lineFilter = liveMapEffectiveLineFilter()) {
  return Object.entries(lineRoutes)
    .filter(([line]) => liveMapLineMatches(line, lineFilter))
    .map(([line, route]) => {
      const points = mapLinePoints(route, projection);
      if (!points) return "";
      return `<polyline class="metro-map-line ${lineClass[line] || ""}" points="${points}" />`;
    })
    .join("");
}

function renderMapStations(positionedStations, projection, lineFilter = liveMapEffectiveLineFilter()) {
  const stationLookup = new Map(stations.map((station) => [station.code, station]));

  return positionedStations
    .map(([code, coordinates]) => {
      const station = stationLookup.get(code);
      if (!station) return "";
      if (!station.lines.some((line) => liveMapLineMatches(line, lineFilter))) return "";

      const x = projection.x(coordinates[1]);
      const y = projection.y(coordinates[0]);
      const classes = [
        "metro-map-station",
        selectedStation?.code === code ? "active" : "",
        station.lines.length > 1 ? "interchange" : "",
      ].filter(Boolean).join(" ");

      return `
        <g class="${classes}" data-map-station="${escapeHtml(code)}" role="button" tabindex="0" aria-label="${escapeHtml(t("networkMapStationAria", { name: station.name }))}">
          <title>${escapeHtml(station.name)}</title>
          <g class="metro-map-station__icon" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
            <path class="metro-map-station__roof" d="M-9 -2 L0 -9 L9 -2 Z"></path>
            <rect class="metro-map-station__building" x="-7.5" y="-2" width="15" height="12" rx="2"></rect>
            <rect class="metro-map-station__door" x="-2.1" y="3" width="4.2" height="7" rx="1"></rect>
          </g>
          <text class="metro-map-station__label" x="${(x + 14).toFixed(1)}" y="${(y - 12).toFixed(1)}">${escapeHtml(station.name)}</text>
          <circle class="map-hitbox" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18"></circle>
        </g>
      `;
    })
    .join("");
}

function renderNetworkMap() {
  if (!networkMap || !activeNetwork) return;

  networkMapTitle.textContent = t("networkMapTitle");
  stopLiveMapPolling();

  if (activeNetwork.id !== "lisbon") {
    liveMapState.projection = null;
    networkMap.innerHTML = `<div class="map-empty">${t("networkMapLisbonOnly")}</div>`;
    return;
  }

  const positionedStations = Object.entries(stationCoordinates)
    .filter(([code]) => stations.some((station) => station.code === code));

  if (!positionedStations.length) {
    liveMapState.projection = null;
    networkMap.innerHTML = `<div class="map-empty">${t("networkMapEmpty")}</div>`;
    return;
  }

  const projection = mapProjection(positionedStations);
  liveMapState.projection = projection;

  networkMap.innerHTML = `
    <div class="network-map__status" id="liveMapStatus" role="status">${t("networkMapLoading")}</div>
    <div class="network-map__filters" aria-label="Filtrar linhas do mapa">${renderMapLineFilters()}</div>
    <div class="network-map__zoom" aria-label="Zoom do mapa">
      <button type="button" data-map-zoom="in" aria-label="Aumentar zoom" title="Aumentar zoom">+</button>
      <button type="button" data-map-zoom="out" aria-label="Diminuir zoom" title="Diminuir zoom">-</button>
    </div>
    <div class="network-map__scroller">
      <svg class="network-map__svg" viewBox="0 0 ${projection.width} ${projection.height}" role="img" aria-label="${escapeHtml(t("networkMapAria"))}">
        <rect class="network-map__background" width="${projection.width}" height="${projection.height}" rx="0"></rect>
        <g class="network-map__tiles">${renderMapTiles(projection)}</g>
        <g class="metro-map-lines">${renderMapRoutes(projection)}</g>
        <g class="metro-map-stations">${renderMapStations(positionedStations, projection)}</g>
        <g id="liveTrainLayer" class="live-train-layer"></g>
      </svg>
    </div>
    <p class="network-map__attribution"><span>Mapa ©</span> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a></p>
    <aside id="liveTrainDetails" class="live-train-details" hidden></aside>
  `;
  const scroller = networkMap.querySelector(".network-map__scroller");
  if (scroller) scroller.scrollLeft = 0;
  applyLiveMapZoom();
  renderLiveTrainLayer();
  syncLiveMapPolling();
}

function applyLiveMapZoom({ preserveCenter = false } = {}) {
  const scroller = networkMap?.querySelector(".network-map__scroller");
  const svg = networkMap?.querySelector(".network-map__svg");
  if (!scroller || !svg || !liveMapState.projection) return;

  const previousWidth = svg.getBoundingClientRect().width || liveMapState.projection.width;
  const previousHeight = svg.getBoundingClientRect().height || liveMapState.projection.height;
  const centerX = scroller.scrollLeft + scroller.clientWidth / 2;
  const centerY = scroller.scrollTop + scroller.clientHeight / 2;
  const relativeX = previousWidth ? centerX / previousWidth : 0.5;
  const relativeY = previousHeight ? centerY / previousHeight : 0.5;
  const zoom = clamp(liveMapState.zoom, LIVE_MAP_MIN_ZOOM, LIVE_MAP_MAX_ZOOM);

  liveMapState.zoom = zoom;
  const scaledWidth = Math.round(liveMapState.projection.width * zoom);
  const renderedWidth = Math.max(scaledWidth, scroller.clientWidth);
  const renderedHeight = liveMapState.projection.height * (renderedWidth / liveMapState.projection.width);
  svg.style.width = `${renderedWidth}px`;
  svg.style.minWidth = `${renderedWidth}px`;
  svg.style.maxWidth = "none";
  scroller.style.height = renderedWidth > scaledWidth
    ? `${Math.ceil(renderedHeight)}px`
    : "";

  if (preserveCenter) {
    scroller.scrollLeft = Math.max(0, relativeX * renderedWidth - scroller.clientWidth / 2);
    scroller.scrollTop = Math.max(0, relativeY * renderedHeight - scroller.clientHeight / 2);
  }

  networkMap.querySelectorAll("[data-map-zoom]").forEach((button) => {
    const direction = button.dataset.mapZoom;
    button.disabled = direction === "in"
      ? zoom >= LIVE_MAP_MAX_ZOOM
      : zoom <= LIVE_MAP_MIN_ZOOM;
  });
}

function setLiveMapZoom(nextZoom) {
  liveMapState.zoom = clamp(nextZoom, LIVE_MAP_MIN_ZOOM, LIVE_MAP_MAX_ZOOM);
  applyLiveMapZoom({ preserveCenter: true });
}

function activeViewId() {
  return document.querySelector(".view.active")?.id || "homeView";
}

function shouldRunLiveMap() {
  return activeNetwork?.id === "lisbon" && activeViewId() === "mapView";
}

function resetLiveMapState() {
  liveMapState.loading = false;
  liveMapState.error = false;
  liveMapState.updatedAt = 0;
  liveMapState.projection = null;
  liveMapState.trains = [];
  liveMapState.selectedTrainId = "";
  liveMapState.followedTrainId = "";
  liveMapState.followedStationCode = "";
  liveMapState.followedTrainCentered = false;
}

function stopLiveMapPolling({ clearState = false } = {}) {
  if (liveMapRefreshTimer) window.clearInterval(liveMapRefreshTimer);
  if (liveMapTickTimer) window.clearInterval(liveMapTickTimer);
  liveMapRefreshTimer = null;
  liveMapTickTimer = null;
  if (clearState) resetLiveMapState();
}

function syncLiveMapPolling() {
  if (!shouldRunLiveMap()) {
    stopLiveMapPolling();
    return;
  }

  if (!liveMapRefreshTimer) {
    loadLiveMapTrains();
    liveMapRefreshTimer = window.setInterval(loadLiveMapTrains, LIVE_MAP_REFRESH_MS);
  }

  if (!liveMapTickTimer) {
    liveMapTickTimer = window.setInterval(renderLiveTrainLayer, LIVE_MAP_TICK_MS);
  }
}

function normalizeStationCode(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const upper = raw.toUpperCase();
  if (stationNamesByCode[upper]) return upper;

  const normalized = normalizeText(raw);
  const station = stations.find((item) => normalizeText(item.name) === normalized);
  return station?.code || "";
}

function flattenLiveMapRecords(value, inherited = {}) {
  if (Array.isArray(value)) {
    return value.flatMap((item) => flattenLiveMapRecords(item, inherited));
  }

  if (!value || typeof value !== "object") return [];

  const entries = Object.entries(value);
  const hasNestedCollections = entries.some(([, entryValue]) => {
    return Array.isArray(entryValue) || (entryValue && typeof entryValue === "object");
  });

  if (!hasNestedCollections) {
    return [{ ...inherited, ...value }];
  }

  return entries.flatMap(([key, entryValue]) => {
    const nextInherited = { ...inherited };
    const stationCode = normalizeStationCode(key);
    if (stationCode) {
      nextInherited.stationCode = stationCode;
    } else if (!nextInherited.destino && key.length > 2) {
      nextInherited.destino = key;
    }
    return flattenLiveMapRecords(entryValue, nextInherited);
  });
}

function liveMapRecords(payload) {
  if (Array.isArray(payload?.resposta) || (payload?.resposta && typeof payload.resposta === "object")) {
    return flattenLiveMapRecords(payload.resposta);
  }
  if (Array.isArray(payload?.response) || (payload?.response && typeof payload.response === "object")) {
    return flattenLiveMapRecords(payload.response);
  }
  if (Array.isArray(payload?.data) || (payload?.data && typeof payload.data === "object")) {
    return flattenLiveMapRecords(payload.data);
  }
  return flattenLiveMapRecords(payload);
}

function recordStationCode(record) {
  return normalizeStationCode(record.stationCode)
    || normalizeStationCode(getField(record, ["stop_id", "stopid", "estacao", "station", "codigoestacao", "codestacao", "codigo", "code", "paragem", "stop"]));
}

function trainRunKey({ line, side, destinationCode, runStartSeconds }) {
  const bucket = Math.round(runStartSeconds / LIVE_MAP_RUN_BUCKET_SECONDS);
  return `${line}|${side}|${destinationCode}|${bucket}`;
}

function liveMapElapsedToStation(originIndex, stationIndex) {
  const segments = Math.abs(stationIndex - originIndex);
  return segments * BETWEEN_STATIONS_SECONDS + Math.max(0, segments - 1) * LIVE_MAP_DWELL_SECONDS;
}

function buildLiveMapTrains(payload, fetchedAt = Date.now()) {
  const nowSeconds = fetchedAt / 1000;
  const grouped = new Map();

  liveMapRecords(payload).forEach((record) => {
    const stationCode = recordStationCode(record);
    const station = stations.find((item) => item.code === stationCode);
    if (!station) return;

    expandTrainItem(record, station)
      .filter((train) => train.source === "live" && train.seconds != null)
      .forEach((train) => {
        const line = normalizeLine(train.line);
        const route = lineRoutes[line] || [];
        const stationIndex = route.indexOf(stationCode);
        const destinationCode = resolveDestinationCode(train.destinationCode || train.destination);
        const side = directionSide(line, stationCode, destinationCode);

        if (!line || !route.length || stationIndex < 0 || !side) return;

        const directionSign = side === "toward-end" ? 1 : -1;
        const originIndex = directionSign > 0 ? 0 : route.length - 1;
        const elapsedToStation = liveMapElapsedToStation(originIndex, stationIndex);
        const runStartSeconds = nowSeconds + train.seconds - elapsedToStation;
        const vehicleId = String(train.vehicleId || "").trim();
        const key = vehicleId
          ? `${line}|${side}|${destinationCode}|${vehicleId}`
          : trainRunKey({ line, side, destinationCode, runStartSeconds });
        const current = grouped.get(key) || {
          id: key,
          line,
          side,
          vehicleId,
          destinationCode,
          direction: train.destination || destinationLabel(destinationCode),
          directionSign,
          originIndex,
          route,
          runStartSamples: [],
          secondsSamples: [],
          stationSamples: [],
        };

        current.runStartSamples.push(runStartSeconds);
        current.secondsSamples.push(train.seconds);
        current.stationSamples.push({
          seconds: train.seconds,
          stationCode,
          stationIndex,
        });
        grouped.set(key, current);
      });
  });

  return [...grouped.values()]
    .map((train) => {
      const preferredAnchor = liveMapState.followedTrainId === train.id && liveMapState.followedStationCode
        ? train.stationSamples.find((sample) => sample.stationCode === liveMapState.followedStationCode)
        : null;
      const anchor = preferredAnchor || train.stationSamples
        .slice()
        .sort((a, b) => a.seconds - b.seconds)[0];

      return {
        ...train,
        anchorArrivalSeconds: anchor ? nowSeconds + anchor.seconds : null,
        anchorStationCode: anchor?.stationCode || "",
        anchorStationIndex: anchor?.stationIndex ?? null,
        runStartSeconds: average(train.runStartSamples),
        seconds: Math.min(...train.secondsSamples),
      };
    })
    .sort((a, b) => {
      const lineOrder = activeNetwork.statusLines.indexOf(a.line) - activeNetwork.statusLines.indexOf(b.line);
      return lineOrder || a.runStartSeconds - b.runStartSeconds;
    });
}

function average(values) {
  return values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
}

async function loadLiveMapTrains() {
  if (!shouldRunLiveMap() || !activeNetwork?.waitingPath) return;

  const requestId = ++liveMapRequestId;
  liveMapState.loading = true;
  liveMapState.error = false;
  updateLiveMapStatus();

  try {
    const response = await fetch(activeNetwork.waitingPath("all"));
    const data = await response.json();
    if (!response.ok) throw data;
    if (requestId !== liveMapRequestId) return;

    liveMapState.trains = buildLiveMapTrains(data);
    liveMapState.updatedAt = Date.now();
    liveMapState.error = false;
  } catch {
    if (requestId !== liveMapRequestId) return;
    liveMapState.error = true;
    liveMapState.trains = [];
    liveMapState.selectedTrainId = "";
  } finally {
    if (requestId === liveMapRequestId) {
      liveMapState.loading = false;
      renderLiveTrainLayer();
    }
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function projectedStationPoint(code, projection) {
  const coordinates = stationCoordinates[code];
  if (!coordinates) return null;
  return {
    x: projection.x(coordinates[1]),
    y: projection.y(coordinates[0]),
  };
}

function trainAngle(fromPoint, toPoint) {
  if (!fromPoint || !toPoint) return 0;
  const angle = Math.atan2(toPoint.y - fromPoint.y, toPoint.x - fromPoint.x) * 180 / Math.PI;
  return Number.isFinite(angle) ? angle : 0;
}

function liveTrainStationStop(route, stationIndex, directionSign, projection) {
  const point = projectedStationPoint(route[stationIndex], projection);
  if (!point) return null;

  const nextIndex = stationIndex + directionSign;
  const previousIndex = stationIndex - directionSign;
  const nextPoint = projectedStationPoint(route[nextIndex], projection);
  const previousPoint = projectedStationPoint(route[previousIndex], projection);
  const angleTarget = nextPoint || previousPoint || point;

  return {
    ...point,
    angle: trainAngle(point, angleTarget),
    nextStationCode: route[nextIndex] || route[stationIndex],
    stopped: true,
  };
}

function liveTrainBetweenStations(route, fromIndex, toIndex, progress, projection) {
  const fromPoint = projectedStationPoint(route[fromIndex], projection);
  const toPoint = projectedStationPoint(route[toIndex], projection);
  if (!fromPoint || !toPoint) return null;

  return {
    x: fromPoint.x + (toPoint.x - fromPoint.x) * progress,
    y: fromPoint.y + (toPoint.y - fromPoint.y) * progress,
    angle: trainAngle(fromPoint, toPoint),
    nextStationCode: route[toIndex],
    stopped: false,
  };
}

function liveTrainPositionBeforeAnchor(train, secondsToAnchor, projection) {
  let currentIndex = train.anchorStationIndex;
  let remainingSeconds = Math.max(0, secondsToAnchor);

  while (currentIndex != null && currentIndex >= 0 && currentIndex < train.route.length) {
    const previousIndex = currentIndex - train.directionSign;
    if (previousIndex < 0 || previousIndex >= train.route.length) {
      return liveTrainStationStop(train.route, currentIndex, train.directionSign, projection);
    }

    if (remainingSeconds <= BETWEEN_STATIONS_SECONDS) {
      const progress = 1 - clamp(remainingSeconds / BETWEEN_STATIONS_SECONDS, 0, 1);
      return liveTrainBetweenStations(train.route, previousIndex, currentIndex, progress, projection);
    }

    remainingSeconds -= BETWEEN_STATIONS_SECONDS;

    if (remainingSeconds <= LIVE_MAP_DWELL_SECONDS) {
      return liveTrainStationStop(train.route, previousIndex, train.directionSign, projection);
    }

    remainingSeconds -= LIVE_MAP_DWELL_SECONDS;
    currentIndex = previousIndex;
  }

  return null;
}

function liveTrainPositionAfterAnchor(train, secondsSinceAnchor, projection) {
  let currentIndex = train.anchorStationIndex;
  let elapsedSeconds = Math.max(0, secondsSinceAnchor);

  if (elapsedSeconds <= LIVE_MAP_DWELL_SECONDS) {
    return liveTrainStationStop(train.route, currentIndex, train.directionSign, projection);
  }

  elapsedSeconds -= LIVE_MAP_DWELL_SECONDS;

  while (currentIndex != null && currentIndex >= 0 && currentIndex < train.route.length) {
    const nextIndex = currentIndex + train.directionSign;
    if (nextIndex < 0 || nextIndex >= train.route.length) {
      return liveTrainStationStop(train.route, currentIndex, train.directionSign, projection);
    }

    if (elapsedSeconds <= BETWEEN_STATIONS_SECONDS) {
      const progress = clamp(elapsedSeconds / BETWEEN_STATIONS_SECONDS, 0, 1);
      return liveTrainBetweenStations(train.route, currentIndex, nextIndex, progress, projection);
    }

    elapsedSeconds -= BETWEEN_STATIONS_SECONDS;
    currentIndex = nextIndex;

    if (elapsedSeconds <= LIVE_MAP_DWELL_SECONDS) {
      return liveTrainStationStop(train.route, currentIndex, train.directionSign, projection);
    }

    elapsedSeconds -= LIVE_MAP_DWELL_SECONDS;
  }

  return null;
}

function liveTrainPosition(train, nowSeconds = Date.now() / 1000) {
  const projection = liveMapState.projection;
  if (!projection || !train.route.length) return null;

  if (train.anchorStationIndex != null && train.anchorArrivalSeconds != null) {
    const secondsToAnchor = train.anchorArrivalSeconds - nowSeconds;
    if (secondsToAnchor > 0) {
      return liveTrainPositionBeforeAnchor(train, secondsToAnchor, projection);
    }

    return liveTrainPositionAfterAnchor(train, Math.abs(secondsToAnchor), projection);
  }

  const point = projectedStationPoint(train.route[train.originIndex], projection);
  if (!point) return null;

  return {
    ...point,
    angle: 0,
    nextStationCode: train.route[train.originIndex],
    stopped: true,
  };
}

function liveMapUpdatedSeconds() {
  return liveMapState.updatedAt ? Math.max(0, Math.floor((Date.now() - liveMapState.updatedAt) / 1000)) : 0;
}

function updateLiveMapStatus() {
  const status = document.querySelector("#liveMapStatus");
  if (!status) return;

  if (liveMapState.loading && !liveMapState.updatedAt) {
    status.textContent = t("networkMapLoading");
    return;
  }

  if (liveMapState.error) {
    status.textContent = t("networkMapUnavailable");
    return;
  }

  if (!liveMapState.trains.length && liveMapState.updatedAt) {
    status.textContent = t("networkMapNoTrains");
    return;
  }

  status.textContent = liveMapState.updatedAt
    ? t("networkMapUpdated", { seconds: liveMapUpdatedSeconds() })
    : t("networkMapLoading");
}

function renderLiveTrainLayer() {
  const layer = document.querySelector("#liveTrainLayer");
  if (!layer || !liveMapState.projection) return;

  const nowSeconds = Date.now() / 1000;
  const lineFilter = liveMapEffectiveLineFilter();
  const visibleTrains = liveMapState.trains
    .filter((train) => !liveMapState.followedTrainId || train.id === liveMapState.followedTrainId)
    .filter((train) => liveMapState.followedTrainId || liveMapLineMatches(train.line, lineFilter))
    .map((train) => ({ train, position: liveTrainPosition(train, nowSeconds) }))
    .filter((item) => item.position);

  layer.innerHTML = visibleTrains
    .map(({ train, position }) => {
      const selected = liveMapState.selectedTrainId === train.id;
      return `
        <g class="metro-map-train ${lineClass[train.line] || ""} ${selected ? "selected" : ""} ${position.stopped ? "stopped" : ""}" data-map-train="${escapeHtml(train.id)}" role="button" tabindex="0" aria-label="${escapeHtml(t("networkTrainAria", { line: train.line, direction: train.direction }))}" transform="translate(${position.x.toFixed(1)} ${position.y.toFixed(1)}) rotate(${position.angle.toFixed(1)})">
          <title>${escapeHtml(`${train.line} - ${train.direction}`)}</title>
          <rect class="metro-map-train__shadow" x="-18" y="-11" width="36" height="22" rx="8"></rect>
          <rect class="metro-map-train__body" x="-16" y="-9" width="32" height="18" rx="6"></rect>
          <rect class="metro-map-train__window" x="-9" y="-5" width="6" height="5" rx="1.5"></rect>
          <rect class="metro-map-train__window" x="1" y="-5" width="6" height="5" rx="1.5"></rect>
          <circle class="metro-map-train__light" cx="11" cy="4" r="2"></circle>
        </g>
      `;
    })
    .join("");

  updateLiveMapStatus();
  renderLiveTrainDetails();
  centerFollowedTrain(visibleTrains);
}

function centerFollowedTrain(visibleTrains) {
  if (!liveMapState.followedTrainId || liveMapState.followedTrainCentered) return;

  const followed = visibleTrains.find(({ train }) => train.id === liveMapState.followedTrainId);
  const scroller = networkMap?.querySelector(".network-map__scroller");
  if (!followed || !scroller) return;

  const zoom = liveMapState.zoom || 1;
  scroller.scrollLeft = Math.max(0, followed.position.x * zoom - scroller.clientWidth / 2);
  scroller.scrollTop = Math.max(0, followed.position.y * zoom - scroller.clientHeight / 2);
  liveMapState.followedTrainCentered = true;
}

function selectLiveMapTrain(trainId) {
  liveMapState.selectedTrainId = liveMapState.selectedTrainId === trainId ? "" : trainId;
  renderLiveTrainLayer();
}

function closeLiveTrainDetails() {
  liveMapState.selectedTrainId = "";
  renderLiveTrainLayer();
}

function renderLiveTrainDetails() {
  const details = document.querySelector("#liveTrainDetails");
  if (!details) return;

  const train = liveMapState.trains.find((item) => item.id === liveMapState.selectedTrainId);
  const position = train ? liveTrainPosition(train) : null;

  if (!train || !position) {
    details.hidden = true;
    details.innerHTML = "";
    return;
  }

  const nextStation = stationNamesByCode[position.nextStationCode] || "-";
  details.hidden = false;
  details.innerHTML = `
    <div class="live-train-details__top">
      <strong>${t("networkTrainDetails")}</strong>
      <button type="button" class="live-train-details__close" data-live-map-close aria-label="${escapeHtml(t("closeButton"))}">×</button>
    </div>
    <dl>
      <div><dt>${t("networkTrainDirection")}</dt><dd>${escapeHtml(train.direction)}</dd></div>
      <div><dt>${t("networkTrainLine")}</dt><dd><span class="selected-line ${lineClass[train.line] || ""}"></span>${escapeHtml(train.line)}</dd></div>
      <div><dt>${t("networkTrainNextStation")}</dt><dd>${escapeHtml(nextStation)}</dd></div>
      <div><dt>${t("networkTrainLastUpdate")}</dt><dd>${t("networkTrainSecondsAgo", { seconds: liveMapUpdatedSeconds() })}</dd></div>
    </dl>
  `;
}

function mapQuery(station) {
  return `${activeNetwork.mapPrefix} ${station.name}`;
}

function findStation(value) {
  const query = normalizeText(value.trim());

  if (!query) return null;

  return stations.find((station) => {
    return normalizeText(station.name) === query || normalizeText(station.code) === query;
  }) || stations.find((station) => normalizeText(`${station.name} ${station.code}`).includes(query));
}

function findJourneyPath(origin, destination) {
  const distances = new Map();
  const previous = new Map();
  const unvisited = new Set();

  origin.lines.forEach((line) => {
    const key = `${origin.code}|${line}`;
    distances.set(key, 0);
    unvisited.add(key);
  });

  while (unvisited.size) {
    let currentKey = null;
    let currentDistance = Infinity;

    unvisited.forEach((key) => {
      const distance = distances.get(key) ?? Infinity;
      if (distance < currentDistance) {
        currentDistance = distance;
        currentKey = key;
      }
    });

    if (!currentKey) break;
    unvisited.delete(currentKey);

    const [stationCode, line] = currentKey.split("|");
    const station = stations.find((item) => item.code === stationCode);
    const route = lineRoutes[line] || [];
    const stationIndex = route.indexOf(stationCode);

    [route[stationIndex - 1], route[stationIndex + 1]].filter(Boolean).forEach((nextCode) => {
      const nextKey = `${nextCode}|${line}`;
      const nextDistance = currentDistance + 1;
      if (nextDistance >= (distances.get(nextKey) ?? Infinity)) return;
      distances.set(nextKey, nextDistance);
      previous.set(nextKey, currentKey);
      unvisited.add(nextKey);
    });

    (station?.lines || []).filter((nextLine) => nextLine !== line).forEach((nextLine) => {
      const nextKey = `${stationCode}|${nextLine}`;
      const nextDistance = currentDistance + 3;
      if (nextDistance >= (distances.get(nextKey) ?? Infinity)) return;
      distances.set(nextKey, nextDistance);
      previous.set(nextKey, currentKey);
      unvisited.add(nextKey);
    });
  }

  const destinationKeys = destination.lines
    .map((line) => `${destination.code}|${line}`)
    .filter((key) => distances.has(key))
    .sort((a, b) => distances.get(a) - distances.get(b));
  if (!destinationKeys.length) return null;

  const states = [];
  let cursor = destinationKeys[0];
  while (cursor) {
    const [code, line] = cursor.split("|");
    states.unshift({ code, line });
    cursor = previous.get(cursor);
  }

  const segments = [];
  let segment = { line: states[0].line, codes: [states[0].code] };

  states.slice(1).forEach((state) => {
    const lastCode = segment.codes[segment.codes.length - 1];
    if (state.code === lastCode && state.line !== segment.line) {
      if (segment.codes.length > 1) segments.push(segment);
      segment = { line: state.line, codes: [state.code] };
      return;
    }
    if (state.code !== lastCode) segment.codes.push(state.code);
  });
  if (segment.codes.length > 1) segments.push(segment);

  return segments.length ? segments : null;
}

function journeyDirection(segment) {
  const route = lineRoutes[segment.line] || [];
  const startIndex = route.indexOf(segment.codes[0]);
  const endIndex = route.indexOf(segment.codes[segment.codes.length - 1]);
  const terminalCode = endIndex > startIndex ? route[route.length - 1] : route[0];
  return stations.find((station) => station.code === terminalCode)?.name || stationNamesByCode[terminalCode] || terminalCode;
}

function expectedJourneyWaitSeconds(segment, date, firstSegment) {
  const direction = journeyDirection(segment);
  const terminal = stations.find((station) => station.name === direction);
  const arrivals = terminal
    ? estimateArrivals(segment.line, segment.codes[0], terminal.code, date)
    : [];

  if (firstSegment && arrivals[0]?.seconds != null) {
    const headway = (lineHeadwayMinutes[segment.line] || 9) * 60;
    return Math.min(arrivals[0].seconds, headway);
  }
  return Math.round((lineHeadwayMinutes[segment.line] || 9) * 30);
}

function formatJourneyTime(date) {
  return date.toLocaleTimeString(currentLanguage === "en" ? "en-GB" : "pt-PT", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function journeyAccessGuide(station, type, destinationQuery = "", recommendedExit = null) {
  if (type === "exit" && recommendedExit?.label) return recommendedExit.label;
  const guide = journeyAccessGuides[activeNetwork.id]?.[station.code];
  if (!guide) {
    if (type === "entrance") return t("journeyEntranceFallback", { station: station.name });
    return t("journeyExitFallback", { station: station.name });
  }

  if (type === "exit" && destinationQuery && guide.alternatives) {
    const query = normalizeText(destinationQuery);
    const alternative = guide.alternatives.find((item) => item.keywords.some((keyword) => query.includes(keyword)));
    if (alternative) return alternative.label;
  }

  return guide[type] || (type === "entrance"
    ? t("journeyEntranceFallback", { station: station.name })
    : t("journeyExitFallback", { station: station.name }));
}

async function recommendedStationExit(station, destinationCoordinates) {
  const coordinates = stationCoordinates[station.code];
  if (!coordinates || !destinationCoordinates || activeNetwork.id !== "lisbon") return null;

  try {
    const params = new URLSearchParams({
      name: station.name,
      code: station.code,
      lat: String(coordinates[0]),
      lon: String(coordinates[1]),
    });
    const response = await fetch(`/api/station-exits?${params}`);
    const exits = await response.json();
    if (!response.ok || !Array.isArray(exits) || !exits.length) return null;

    const selected = exits
      .map((exit) => ({
        ...exit,
        distance: distanceInMeters(
          [exit.latitude, exit.longitude],
          destinationCoordinates,
        ),
      }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (selected.label) {
      const prefix = selected.elevator
        ? (currentLanguage === "en" ? "Lift — " : "Elevador — ")
        : "";
      return { ...selected, label: `${prefix}${selected.label}` };
    }
    const addressResponse = await fetch(`/api/exit-address?lat=${encodeURIComponent(selected.latitude)}&lon=${encodeURIComponent(selected.longitude)}`);
    const address = await addressResponse.json();
    if (!addressResponse.ok) return null;

    const prefix = selected.elevator
      ? (currentLanguage === "en" ? "Lift" : "Elevador")
      : selected.ref
        ? (currentLanguage === "en" ? `Exit ${selected.ref}` : `Acesso ${selected.ref}`)
        : (currentLanguage === "en" ? "Exit" : "Saída");
    const label = address.road ? `${prefix} — ${address.road}` : prefix;
    return { ...selected, label };
  } catch {
    return null;
  }
}

function journeyMapsUrl(destination, place, recommendedExit = null) {
  const stationQuery = recommendedExit
    ? `${recommendedExit.latitude},${recommendedExit.longitude}`
    : `${activeNetwork.mapPrefix} ${destination.name}`;
  const target = place?.coordinates?.join(",") || place?.name || "";
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(stationQuery)}&destination=${encodeURIComponent(target)}&travelmode=walking`;
}

function journeyTransitMapsUrl(origin, place) {
  const stationQuery = origin.coordinates?.join(",") || `${activeNetwork.mapPrefix} ${origin.name}`;
  const target = place?.coordinates?.join(",") || place?.name || "";
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(stationQuery)}&destination=${encodeURIComponent(target)}&travelmode=transit`;
}

function bestDestinationStation(origin, place) {
  return stations
    .map((station) => {
      const coordinates = stationCoordinates[station.code];
      if (!coordinates) return null;
      const walkingDistance = distanceInMeters(coordinates, place.coordinates);
      const segments = station.code === origin.code ? [] : findJourneyPath(origin, station);
      if (station.code !== origin.code && !segments) return null;
      return { station, segments, walkingDistance };
    })
    .filter(Boolean)
    .sort((a, b) => a.walkingDistance - b.walkingDistance)[0] || null;
}

function clearJourneyDestinationSuggestions() {
  if (journeyDestinationSearchTimer) window.clearTimeout(journeyDestinationSearchTimer);
  journeyDestinationSearchTimer = null;
  journeyDestinationSuggestions = [];
  journeyDestinationActiveIndex = -1;
  journeyDestinationOptions.innerHTML = "";
  journeyDestinationOptions.hidden = true;
  journeyDestination.setAttribute("aria-expanded", "false");
  journeyDestination.removeAttribute("aria-activedescendant");
}

function cancelJourneyDestinationSuggestions() {
  journeyDestinationSearchSequence += 1;
  clearJourneyDestinationSuggestions();
}

function renderJourneyDestinationSuggestions(suggestions) {
  journeyDestinationSuggestions = suggestions.slice(0, 6);
  journeyDestinationActiveIndex = -1;

  if (!journeyDestinationSuggestions.length) {
    clearJourneyDestinationSuggestions();
    return;
  }

  journeyDestinationOptions.innerHTML = journeyDestinationSuggestions.map((suggestion, index) => `
    <button
      id="journeyDestinationOption${index}"
      class="journey-destination-option"
      type="button"
      role="option"
      aria-selected="false"
      data-destination-index="${index}"
    >
      <strong>${escapeHtml(suggestion.label)}</strong>
      <span>${escapeHtml(suggestion.type === "station" ? t("journeyDestinationStationOption") : t("journeyDestinationPlaceOption"))}</span>
    </button>
  `).join("");
  journeyDestinationOptions.hidden = false;
  journeyDestination.setAttribute("aria-expanded", "true");
}

function setJourneyDestinationActiveIndex(index) {
  if (!journeyDestinationSuggestions.length) return;
  journeyDestinationActiveIndex = (index + journeyDestinationSuggestions.length) % journeyDestinationSuggestions.length;

  journeyDestinationOptions.querySelectorAll("[data-destination-index]").forEach((option, optionIndex) => {
    const isActive = optionIndex === journeyDestinationActiveIndex;
    option.classList.toggle("active", isActive);
    option.setAttribute("aria-selected", String(isActive));
  });
  const activeId = `journeyDestinationOption${journeyDestinationActiveIndex}`;
  journeyDestination.setAttribute("aria-activedescendant", activeId);
  document.querySelector(`#${activeId}`)?.scrollIntoView({ block: "nearest" });
}

function selectJourneyDestinationSuggestion(index) {
  const suggestion = journeyDestinationSuggestions[index];
  if (!suggestion) return;

  journeyDestinationSelection = suggestion;
  journeyDestination.value = suggestion.label;
  cancelJourneyDestinationSuggestions();
  journeyDestination.focus();
}

function localJourneyDestinationSuggestions(query) {
  const normalizedQuery = normalizeText(query);
  return stations
    .filter((station) => normalizeText(`${station.name} ${station.code}`).includes(normalizedQuery))
    .slice(0, 5)
    .map((station) => ({
      type: "station",
      label: station.name,
      name: station.name,
      coordinates: stationCoordinates[station.code],
      stationCode: station.code,
    }))
    .filter((suggestion) => suggestion.coordinates);
}

async function searchJourneyDestinations(query, sequence) {
  const localSuggestions = localJourneyDestinationSuggestions(query);
  renderJourneyDestinationSuggestions(localSuggestions);

  try {
    const response = await fetch(`/api/geocode?q=${encodeURIComponent(query)}&network=${encodeURIComponent(activeNetwork.id)}`);
    const places = await response.json();
    if (sequence !== journeyDestinationSearchSequence || journeyDestination.value.trim() !== query) return;
    if (!response.ok || !Array.isArray(places)) return;

    const localNames = new Set(localSuggestions.map((suggestion) => normalizeText(suggestion.label)));
    const placeNames = new Set();
    const placeSuggestions = places
      .filter((place) => !localNames.has(normalizeText(place.name)))
      .filter((place) => {
        const name = normalizeText(place.name);
        if (placeNames.has(name)) return false;
        placeNames.add(name);
        return true;
      })
      .map((place) => ({
        type: "place",
        label: place.name,
        name: place.name,
        coordinates: [place.latitude, place.longitude],
      }));
    renderJourneyDestinationSuggestions([...localSuggestions, ...placeSuggestions]);
  } catch {
    if (sequence === journeyDestinationSearchSequence) {
      renderJourneyDestinationSuggestions(localSuggestions);
    }
  }
}

function scheduleJourneyDestinationSearch() {
  const query = journeyDestination.value.trim();
  journeyDestinationSelection = null;
  journeyDestinationSearchSequence += 1;
  const sequence = journeyDestinationSearchSequence;

  if (journeyDestinationSearchTimer) window.clearTimeout(journeyDestinationSearchTimer);
  if (query.length < 3) {
    clearJourneyDestinationSuggestions();
    return;
  }

  const localSuggestions = localJourneyDestinationSuggestions(query);
  renderJourneyDestinationSuggestions(localSuggestions);
  journeyDestinationSearchTimer = window.setTimeout(() => {
    searchJourneyDestinations(query, sequence);
  }, 350);
}

function selectTransportInterface(place) {
  if (activeNetwork.id !== "lisbon") return null;

  const directQuery = normalizeText(place.query);
  const matched = lisbonTransportInterfaces.find((item) => (
    item.keywords.some((keyword) => directQuery.includes(normalizeText(keyword)))
  ));
  if (matched) {
    const rules = matched.connectionRules || [];
    const connectionRule = rules.find((rule) => (
      rule.keywords.some((keyword) => directQuery.includes(normalizeText(keyword)))
    ));
    return { ...matched, connection: connectionRule?.connection || matched.connection };
  }

  return null;
}

function renderTransitContinuation(journey) {
  return `
    <article class="journey-transit-card">
      <span class="journey-transit-card__icon" aria-hidden="true">↗</span>
      <div>
        <strong>${escapeHtml(t("journeyTransitTitle"))}</strong>
        <p>${escapeHtml(t("journeyTransitFrom", { interfaceName: journey.transportInterface.label }))}</p>
        <p>${escapeHtml(t("journeyTransitInterface", { connection: journey.transportInterface.connection }))}</p>
        <a href="${escapeHtml(journeyTransitMapsUrl({
          name: journey.transportInterface.label,
          coordinates: journey.transportInterface.coordinates,
        }, journey.place))}" target="_blank" rel="noreferrer">
          ${escapeHtml(t("journeyTransitLink"))}
        </a>
      </div>
    </article>
  `;
}

function renderFullTransitJourney(journey) {
  journeySummary.innerHTML = `
    <div>
      <p class="eyebrow">${escapeHtml(t("journeyEyebrow"))}</p>
      <h2>${escapeHtml(journey.origin.name)} <span aria-hidden="true">→</span> ${escapeHtml(journey.place.query)}</h2>
    </div>
    <div class="journey-summary__meta">
      <strong>${escapeHtml(t("journeyFullTransitTitle"))}</strong>
      <span>${escapeHtml(t("journeyFullTransitMeta"))}</span>
    </div>
  `;
  journeyTimeline.innerHTML = `
    <article class="journey-transit-card">
      <span class="journey-transit-card__icon" aria-hidden="true">↗</span>
      <div>
        <strong>${escapeHtml(t("journeyFullTransitTitle"))}</strong>
        <p>${escapeHtml(t("journeyFullTransitDescription"))}</p>
        <a href="${escapeHtml(journeyTransitMapsUrl({
          name: journey.origin.name,
          coordinates: stationCoordinates[journey.origin.code],
        }, journey.place))}" target="_blank" rel="noreferrer">
          ${escapeHtml(t("journeyFullTransitLink"))}
        </a>
      </div>
    </article>
  `;
  journeyAccess.innerHTML = `
    <h3>${escapeHtml(t("journeyAccessTitle"))}</h3>
    <div class="journey-access__grid single">
      <article>
        <span>${escapeHtml(t("journeyEntrance"))} · ${escapeHtml(journey.origin.name)}</span>
        <strong>${escapeHtml(journeyAccessGuide(journey.origin, "entrance"))}</strong>
      </article>
    </div>
  `;
  journeyError.hidden = true;
  journeyResults.hidden = false;
}

async function loadJourneyLiveTimes(journey) {
  if (!journey?.segments?.length || activeNetwork.dataMode !== "live") {
    if (journey) journey.liveTimes = [];
    return;
  }

  const liveTimes = await Promise.all(journey.segments.map(async (segment) => {
    const station = stations.find((item) => item.code === segment.codes[0]);
    const targetCode = segment.codes[segment.codes.length - 1];
    const targetSide = directionSide(segment.line, station.code, targetCode);

    try {
      const response = await fetch(activeNetwork.waitingPath(station.code));
      const data = await response.json();
      if (!response.ok) throw data;

      return asArray(data)
        .flatMap((item) => expandTrainItem(item, station))
        .filter((train) => {
          const destinationCode = train.destinationCode || resolveDestinationCode(train.destination);
          return train.source === "live"
            && train.line === segment.line
            && directionSide(segment.line, station.code, destinationCode) === targetSide
            && (train.seconds != null || train.minutes != null);
        })
        .map((train) => ({
          ...train,
          seconds: train.seconds ?? train.minutes * 60,
        }))
        .sort((a, b) => a.seconds - b.seconds);
    } catch {
      return [];
    }
  }));

  journey.liveTimes = liveTimes;
  journey.liveTimesFetchedAt = Date.now();
}

async function refreshJourneyLiveTimes() {
  if (!currentJourney || document.querySelector(".view.active")?.id !== "journeyView") return;
  await loadJourneyLiveTimes(currentJourney);
  renderJourney(currentJourney);
}

function renderJourney(journey) {
  if (journey.fullTransitOnly) {
    renderFullTransitJourney(journey);
    return;
  }

  const now = new Date();
  let cursor = new Date(now);
  let totalStations = 0;
  const liveElapsedSeconds = journey.liveTimesFetchedAt
    ? Math.max(0, Math.round((Date.now() - journey.liveTimesFetchedAt) / 1000))
    : 0;

  const renderedSegments = journey.segments.map((segment, index) => {
    if (index > 0) cursor = new Date(cursor.getTime() + TRANSFER_SECONDS * 1000);
    const readyInSeconds = Math.max(0, Math.round((cursor.getTime() - now.getTime()) / 1000));
    const liveTrains = (journey.liveTimes?.[index] || [])
      .map((train) => ({ ...train, seconds: Math.max(0, train.seconds - liveElapsedSeconds) }))
      .filter((train) => train.seconds >= readyInSeconds)
      .slice(0, 3)
      .map((train) => ({
        ...train,
        waitSeconds: Math.max(0, train.seconds - readyInSeconds),
      }));
    const direction = journeyDirection(segment);
    const terminal = stations.find((station) => station.name === direction);
    const estimatedTrains = terminal
      ? estimateArrivals(segment.line, segment.codes[0], terminal.code, cursor)
        .slice(0, 3)
        .map((train) => ({ ...train, waitSeconds: train.seconds }))
      : [];
    const fallbackWait = expectedJourneyWaitSeconds(segment, cursor, index === 0);
    const headwaySeconds = (lineHeadwayMinutes[segment.line] || 9) * 60;
    const fallbackTrains = Array.from({ length: 3 }, (_, trainIndex) => ({
      source: "estimated",
      waitSeconds: fallbackWait + trainIndex * headwaySeconds,
    }));
    const availableTrains = liveTrains.length
      ? liveTrains
      : (estimatedTrains.length ? estimatedTrains : fallbackTrains);
    const upcomingTrains = [...availableTrains];
    while (upcomingTrains.length < 3) {
      const previousWait = upcomingTrains[upcomingTrains.length - 1]?.waitSeconds
        ?? fallbackWait - headwaySeconds;
      upcomingTrains.push({
        source: "estimated",
        waitSeconds: previousWait + headwaySeconds,
      });
    }
    const hasLiveTrains = upcomingTrains.some((train) => train.source === "live");
    const hasEstimatedTrains = upcomingTrains.some((train) => train.source !== "live");
    const liveTrain = upcomingTrains[0]?.source === "live" ? upcomingTrains[0] : null;
    const waitSeconds = upcomingTrains[0]?.waitSeconds ?? fallbackWait;
    const departure = new Date(cursor.getTime() + waitSeconds * 1000);
    const rideSeconds = (segment.codes.length - 1) * BETWEEN_STATIONS_SECONDS;
    const arrival = new Date(departure.getTime() + rideSeconds * 1000);
    const start = stations.find((station) => station.code === segment.codes[0]);
    const end = stations.find((station) => station.code === segment.codes[segment.codes.length - 1]);
    totalStations += segment.codes.length - 1;
    cursor = arrival;

    return {
      ...segment,
      start,
      end,
      direction,
      departure,
      arrival,
      liveTrain,
      hasLiveTrains,
      hasEstimatedTrains,
      upcomingTrains,
      waitSeconds,
    };
  });

  const walkingMinutes = journey.transportInterface ? 0 : Math.ceil(journey.walkingDistance / 80);
  const durationMinutes = Math.max(1, Math.ceil((cursor.getTime() - now.getTime()) / 60000) + walkingMinutes);
  const changes = renderedSegments.length - 1;
  const hasLiveTimes = renderedSegments.some((segment) => segment.liveTrain);
  journeySummary.innerHTML = `
    <div>
      <p class="eyebrow">${escapeHtml(t("journeyEyebrow"))}</p>
      <h2>${escapeHtml(journey.origin.name)} <span aria-hidden="true">→</span> ${escapeHtml(journey.place.query)}</h2>
    </div>
    <div class="journey-summary__meta">
      ${journey.transportInterface
        ? `<strong>${escapeHtml(t("journeyUntilInterface", {
          minutes: durationMinutes,
          interfaceName: journey.transportInterface.label,
        }))}</strong>`
        : `<strong>${escapeHtml(t("journeyDuration", { minutes: durationMinutes }))}</strong>`}
      <span>${renderedSegments.length
        ? `${escapeHtml(t("journeyStations", { count: totalStations }))} · ${escapeHtml(t("journeySummary", { changes }))} · ${escapeHtml(hasLiveTimes ? t("journeyLiveTimes") : t("journeyEstimated"))}`
        : journey.transportInterface
          ? escapeHtml(t("journeyTransitTitle"))
          : escapeHtml(t("journeyWalkingDistance", { distance: formatDistance(journey.walkingDistance) }))}</span>
    </div>
  `;

  const metroTimeline = renderedSegments.length ? renderedSegments.map((segment, index) => `
    <article class="journey-leg">
      <div class="journey-node">
        <time>${escapeHtml(formatJourneyTime(segment.departure))}</time>
        <span class="journey-node__marker ${lineClass[segment.line] || ""}"></span>
        <div>
          <strong>${escapeHtml(segment.start.name)}</strong>
          <span>${escapeHtml(index === 0 ? t("journeyDeparture") : t("journeyTransfer", { station: segment.start.name, line: segment.line }))}</span>
          <div class="journey-upcoming-trains ${segment.hasLiveTrains ? "live" : "estimated"}">
            <span>${escapeHtml(t("journeyNextTrains"))}</span>
            <div>
              ${segment.upcomingTrains.map((train) => `
                <strong>${escapeHtml(formatWait({ seconds: train.waitSeconds }))}</strong>
              `).join("")}
            </div>
            <small>${escapeHtml(segment.hasLiveTrains && segment.hasEstimatedTrains
              ? t("journeyMixedTimes")
              : segment.hasLiveTrains
                ? t("liveTime")
                : t("estimatedBySchedule"))}</small>
            ${index > 0 && !segment.hasLiveTrains
              ? `<p class="journey-intermediate-note">${escapeHtml(t("journeyIntermediateTimesNote"))}</p>`
              : ""}
          </div>
        </div>
      </div>
      <div class="journey-ride line-${lineClass[segment.line] || "default"}">
        <span class="selected-line ${lineClass[segment.line] || ""}" aria-hidden="true"></span>
        <strong>${escapeHtml(t("journeyLineDirection", { line: segment.line, direction: segment.direction }))}</strong>
        <span>${escapeHtml(t("journeyStations", { count: segment.codes.length - 1 }))}</span>
      </div>
      <div class="journey-node">
        <time>${escapeHtml(formatJourneyTime(segment.arrival))}</time>
        <span class="journey-node__marker ${lineClass[segment.line] || ""}"></span>
        <div>
          <strong>${escapeHtml(segment.end.name)}</strong>
          <span>${escapeHtml(index === renderedSegments.length - 1 ? t("journeyArrival") : t("journeyTransfer", {
            station: segment.end.name,
            line: renderedSegments[index + 1].line,
          }))}</span>
        </div>
      </div>
    </article>
  `).join("") : journey.transportInterface ? "" : `
    <div class="journey-walk-only">
      <strong>${escapeHtml(t("journeyWalkOnly", { station: journey.origin.name }))}</strong>
      <span>${escapeHtml(t("journeyWalkingDistance", { distance: formatDistance(journey.walkingDistance) }))}</span>
    </div>
  `;
  journeyTimeline.innerHTML = `${metroTimeline}${journey.transportInterface ? renderTransitContinuation(journey) : ""}`;

  const entrance = journeyAccessGuide(journey.origin, "entrance");
  const exit = journeyAccessGuide(
    journey.destination,
    "exit",
    `${journey.place.query} ${journey.place.name}`,
    journey.recommendedExit,
  );
  journeyAccess.innerHTML = `
    <h3>${escapeHtml(t("journeyAccessTitle"))}</h3>
    <div class="journey-access__grid${renderedSegments.length ? "" : " single"}">
      ${renderedSegments.length ? `<article>
        <span>${escapeHtml(t("journeyEntrance"))} · ${escapeHtml(journey.origin.name)}</span>
        <strong>${escapeHtml(entrance)}</strong>
      </article>` : ""}
      <article>
        <span>${escapeHtml(t("journeyExit"))} · ${escapeHtml(journey.destination.name)}</span>
        <strong>${escapeHtml(exit)}</strong>
        ${journey.transportInterface
          ? `<p>${escapeHtml(t("journeyTransitInterface", { connection: journey.transportInterface.connection }))}</p>`
          : `<p>${escapeHtml(t("journeyWalkingDistance", { distance: formatDistance(journey.walkingDistance) }))}</p>
             <p>${escapeHtml(t("journeyWalkTo", { landmark: journey.place.query }))}</p>
             <a href="${escapeHtml(journeyMapsUrl(journey.destination, journey.place, journey.recommendedExit))}" target="_blank" rel="noreferrer">${escapeHtml(t("journeyExitMap"))}</a>`}
      </article>
    </div>
  `;

  journeyError.hidden = true;
  journeyResults.hidden = false;
}

async function planJourney() {
  const origin = findStation(journeyOrigin.value);
  const destinationQuery = journeyDestination.value.trim();

  if (!origin || !destinationQuery) {
    journeyError.textContent = t("journeyErrorStations");
    journeyError.hidden = false;
    journeyResults.hidden = true;
    currentJourney = null;
    return;
  }

  const submitButton = journeyForm.querySelector("[type='submit']");
  submitButton.disabled = true;
  submitButton.textContent = t("journeySearching");
  journeyError.hidden = true;

  try {
    const exactDestinationStation = stations.find((station) => (
      normalizeText(station.name) === normalizeText(destinationQuery)
      || normalizeText(station.code) === normalizeText(destinationQuery)
    ));
    let place;

    if (
      journeyDestinationSelection
      && normalizeText(journeyDestinationSelection.label) === normalizeText(destinationQuery)
    ) {
      place = {
        query: destinationQuery,
        name: journeyDestinationSelection.name,
        coordinates: journeyDestinationSelection.coordinates,
      };
    } else if (exactDestinationStation && stationCoordinates[exactDestinationStation.code]) {
      place = {
        query: destinationQuery,
        name: exactDestinationStation.name,
        coordinates: stationCoordinates[exactDestinationStation.code],
      };
    } else {
      const response = await fetch(`/api/geocode?q=${encodeURIComponent(destinationQuery)}&network=${encodeURIComponent(activeNetwork.id)}`);
      const places = await response.json();
      if (!response.ok || !Array.isArray(places) || !places.length) throw new Error("destination_not_found");

      place = {
        query: destinationQuery,
        name: places[0].name,
        coordinates: [places[0].latitude, places[0].longitude],
      };
    }
    const recommendation = bestDestinationStation(origin, place);
    if (!recommendation) throw new Error("route_not_found");
    if (recommendation.walkingDistance > MAX_METRO_WALKING_DISTANCE) {
      const transportInterface = selectTransportInterface(place);
      if (!transportInterface) {
        currentJourney = {
          origin,
          place,
          segments: [],
          liveTimes: [],
          fullTransitOnly: true,
        };
        renderJourney(currentJourney);
        if (journeyRefreshTimer) window.clearInterval(journeyRefreshTimer);
        return;
      }
      const interfaceStation = stations.find((station) => station.code === transportInterface.stationCode);
      if (!interfaceStation) throw new Error("route_not_found");
      const segments = interfaceStation.code === origin.code ? [] : findJourneyPath(origin, interfaceStation);
      if (interfaceStation.code !== origin.code && !segments) throw new Error("route_not_found");
      const recommendedExit = await recommendedStationExit(interfaceStation, transportInterface.coordinates);

      currentJourney = {
        origin,
        destination: interfaceStation,
        place,
        walkingDistance: 0,
        segments,
        recommendedExit,
        transportInterface,
      };
      await loadJourneyLiveTimes(currentJourney);
      renderJourney(currentJourney);
      if (journeyRefreshTimer) window.clearInterval(journeyRefreshTimer);
      journeyRefreshTimer = window.setInterval(refreshJourneyLiveTimes, 20000);
      return;
    }
    const recommendedExit = await recommendedStationExit(recommendation.station, place.coordinates);
    const walkingDistance = recommendedExit
      ? distanceInMeters(
        [recommendedExit.latitude, recommendedExit.longitude],
        place.coordinates,
      )
      : recommendation.walkingDistance;

    journeyOrigin.value = origin.name;
    currentJourney = {
      origin,
      destination: recommendation.station,
      place,
      walkingDistance,
      segments: recommendation.segments,
      recommendedExit,
    };
    await loadJourneyLiveTimes(currentJourney);
    renderJourney(currentJourney);
    if (journeyRefreshTimer) window.clearInterval(journeyRefreshTimer);
    journeyRefreshTimer = window.setInterval(refreshJourneyLiveTimes, 20000);
  } catch (error) {
    journeyError.textContent = error.message === "route_not_found"
      ? t("journeyErrorUnavailable")
      : t("journeyErrorDestination");
    journeyError.hidden = false;
    journeyResults.hidden = true;
    currentJourney = null;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = t("journeySearch");
  }
}

function asArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.resposta)) return payload.resposta;
  if (Array.isArray(payload?.response)) return payload.response;
  if (payload?.resposta && typeof payload.resposta === "object") return flattenRecords(payload.resposta);
  if (payload && typeof payload === "object") return [payload];
  return [];
}

function flattenRecords(value, inherited = {}) {
  if (Array.isArray(value)) {
    return value.flatMap((item) => flattenRecords(item, inherited));
  }

  if (!value || typeof value !== "object") {
    return [];
  }

  const entries = Object.entries(value);
  const hasNestedCollections = entries.some(([, entryValue]) => {
    return Array.isArray(entryValue) || (entryValue && typeof entryValue === "object");
  });

  if (!hasNestedCollections) {
    return [{ ...inherited, ...value }];
  }

  return entries.flatMap(([key, entryValue]) => {
    const nextInherited = { ...inherited };
    if (!nextInherited.destino && key.length > 2) nextInherited.destino = key;
    return flattenRecords(entryValue, nextInherited);
  });
}

function getField(item, names) {
  const entry = Object.entries(item || {}).find(([key]) => names.includes(normalizeText(key)));
  return entry?.[1];
}

function parseMinutes(value) {
  if (value == null) return null;
  if (typeof value === "number") return value;
  const text = String(value).trim();
  const match = text.match(/(\d+)/);
  if (!match) return null;

  const amount = Number(match[1]);
  return amount > 90 ? Math.ceil(amount / 60) : amount;
}

function parseArrivalSeconds(value) {
  const seconds = Number(value);
  if (!Number.isFinite(seconds)) return null;
  return Math.max(0, Math.round(seconds));
}

function formatApiTimestamp(value) {
  const text = String(value || "");
  if (!/^\d{14}$/.test(text)) return null;

  return `${text.slice(8, 10)}:${text.slice(10, 12)}`;
}

function destinationLabel(value) {
  const key = String(value || "");
  return destinationNames[key] || stationNamesByCode[key] || (key ? `${t("destination")} ${key}` : t("destination"));
}

function resolveDestinationCode(value) {
  const key = String(value || "").trim();
  if (!key) return "";
  if (stationNamesByCode[key]) return key;

  const label = destinationLabel(key);
  const normalizedValues = [key, label].map(normalizeText);
  const station = stations.find((item) => normalizedValues.includes(normalizeText(item.name)));

  return station?.code || key;
}

function normalizeLine(value) {
  const text = normalizeText(String(value || ""));

  if (["am", "amarela", "yellow"].includes(text)) return "Amarela";
  if (["az", "azul", "blue"].includes(text)) return "Azul";
  if (["vd", "vr", "verde", "green"].includes(text)) return "Verde";
  if (["vm", "vermelha", "red"].includes(text)) return "Vermelha";
  if (["a", "b", "bx", "c", "d", "e", "f"].includes(text)) return text === "bx" ? "Bx" : text.toUpperCase();

  return Object.keys(lineClass).find((line) => normalizeText(line) === text) || null;
}

function lineFromDestination(value, station, apiLine) {
  const normalizedApiLine = normalizeLine(apiLine);
  if (normalizedApiLine) return normalizedApiLine;

  const key = String(value || "");
  const options = destinationLineOptions[key] || (destinationLines[key] ? [destinationLines[key]] : []);
  const stationLine = station?.lines.find((line) => options.includes(line));

  return stationLine || options[0] || station?.lines[0] || "";
}

function expandTrainItem(item, station = selectedStation) {
  const rawDestinationCode = getField(item, ["destino", "destination", "sentido", "direcao", "direccao"]);
  const destinationCode = resolveDestinationCode(rawDestinationCode);
  const destination = destinationLabel(rawDestinationCode);
  const apiLine = getField(item, ["linha", "line"]);
  const line = lineFromDestination(rawDestinationCode, station, apiLine);
  const apiPredictions = [
    ["tempoChegada1", getField(item, ["tempochegada1"]), getField(item, ["comboio", "train", "vehicle", "vehicleid"])],
    ["tempoChegada2", getField(item, ["tempochegada2"]), getField(item, ["comboio2", "train2", "vehicle2", "vehicleid2"])],
    ["tempoChegada3", getField(item, ["tempochegada3"]), getField(item, ["comboio3", "train3", "vehicle3", "vehicleid3"])],
  ].filter(([, value]) => value != null);

  if (apiPredictions.length) {
    return apiPredictions
      .map(([key, value, vehicleId]) => ({
        destination: String(destination),
        destinationCode: String(destinationCode),
        line: String(line),
        vehicleId: vehicleId == null ? "" : String(vehicleId),
        seconds: parseArrivalSeconds(value),
        minutes: null,
        time: formatApiTimestamp(getField(item, ["hora"])),
        source: "live",
        raw: { ...item, predictionKey: key },
      }))
      .filter((train) => train.seconds != null);
  }

  const entries = Object.entries(item || {});
  const predictionEntries = entries.filter(([key]) => /tempo|hora|previs|arrival|minuto/i.test(normalizeText(key)));

  if (predictionEntries.length > 1) {
    return predictionEntries.map(([key, value]) => ({
      destination: String(destination),
      destinationCode: String(destinationCode),
      line: String(line),
      minutes: /hora|previs|arrival/i.test(normalizeText(key)) ? null : parseMinutes(value),
      time: /hora|previs|arrival/i.test(normalizeText(key)) ? String(value) : null,
      source: "live",
      raw: item,
    }));
  }

  const waitValue = getField(item, ["tempoespera", "tempo", "minutos", "minutes", "temporestante"]);
  const timeValue = getField(item, ["hora", "horachegada", "previsao", "previsto", "arrival"]);

  return [{
    destination: String(destination),
    destinationCode: String(destinationCode),
    line: String(line),
    minutes: parseMinutes(waitValue),
    time: timeValue ? String(timeValue) : null,
    source: "live",
    raw: item,
  }];
}

function minutesSinceServiceDay(date) {
  const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  return minutes < 3 * 60 ? minutes + 24 * 60 : minutes;
}

function isReachableDirection(line, stationCode, destinationCode) {
  const route = lineRoutes[line] || [];
  const stationIndex = route.indexOf(stationCode);
  const destinationIndex = route.indexOf(destinationCode);

  if (!line || !stationCode || !destinationCode) return true;
  if (!route.length || stationIndex < 0 || destinationIndex < 0) return true;
  if (stationIndex === destinationIndex) return false;

  const originIndex = destinationIndex === 0 ? route.length - 1 : 0;

  if (destinationIndex > originIndex && stationIndex > destinationIndex) return false;
  if (destinationIndex < originIndex && stationIndex < destinationIndex) return false;

  return true;
}

function directionSide(line, stationCode, destinationCode) {
  const route = lineRoutes[line] || [];
  const stationIndex = route.indexOf(stationCode);
  const destinationIndex = route.indexOf(destinationCode);

  if (!route.length || stationIndex < 0 || destinationIndex < 0 || stationIndex === destinationIndex) return "";

  return destinationIndex < stationIndex ? "toward-start" : "toward-end";
}

function estimateArrivals(line, stationCode, destinationCode, now = new Date()) {
  const route = lineRoutes[line] || [];
  const stationIndex = route.indexOf(stationCode);
  const destinationIndex = route.indexOf(destinationCode);
  const originIndex = destinationIndex === 0 ? route.length - 1 : 0;

  if (!isReachableDirection(line, stationCode, destinationCode)) return [];
  if (stationIndex < 0 || destinationIndex < 0) return [];

  const headwaySeconds = (lineHeadwayMinutes[line] || 9) * 60;
  const offsetSeconds = Math.abs(stationIndex - originIndex) * BETWEEN_STATIONS_SECONDS;
  const serviceStartSeconds = SERVICE_START_MINUTES * 60;
  const serviceEndSeconds = SERVICE_END_MINUTES * 60;
  const nowSeconds = Math.round(minutesSinceServiceDay(now) * 60);
  const arrivals = [];

  for (let departure = serviceStartSeconds; departure <= serviceEndSeconds && arrivals.length < 3; departure += headwaySeconds) {
    const arrival = departure + offsetSeconds;
    const seconds = arrival - nowSeconds;
    if (seconds >= 0) {
      arrivals.push({
        destinationCode,
        destination: destinationLabel(destinationCode),
        line,
        seconds,
        minutes: null,
        time: null,
        source: "estimated",
      });
    }
  }

  return arrivals;
}

function trainDirectionKey(train) {
  const destinationCode = train.destinationCode || resolveDestinationCode(train.destination);
  const side = directionSide(train.line, selectedStation?.code, destinationCode);

  return side ? `${train.line} ${side}` : `${train.line} ${normalizeText(train.destination)}`;
}

function liveMapTrainIdForPrediction(train, station = selectedStation) {
  const line = normalizeLine(train.line);
  const destinationCode = resolveDestinationCode(train.destinationCode || train.destination);
  const side = directionSide(line, station?.code, destinationCode);
  const vehicleId = String(train.vehicleId || "").trim();

  if (!line || !side || !destinationCode || !vehicleId) return "";
  return `${line}|${side}|${destinationCode}|${vehicleId}`;
}

function followTrain(trainId, stationCode = selectedStation?.code || "") {
  if (!trainId || activeNetwork?.id !== "lisbon") return;

  liveMapState.followedTrainId = trainId;
  liveMapState.followedStationCode = stationCode;
  liveMapState.selectedTrainId = trainId;
  liveMapState.followedTrainCentered = false;
  activateView("mapView", { clearStation: true, updateHistory: false });
  pushUrl(mapPathForTrain(trainId, activeNetwork.id, stationCode));
  renderLiveTrainLayer();
  syncLiveMapPolling();
}

function destinationListLabel(group) {
  const sortedTrains = [...group]
    .sort((a, b) => (a.seconds ?? a.minutes ?? 99999) - (b.seconds ?? b.minutes ?? 99999));
  const destinations = [...new Set(sortedTrains.map((train) => train.destination).filter(Boolean))];

  return destinations.join(" / ") || t("destination");
}

function estimatedTrainsForMissingGroups(groups) {
  if (!selectedStation) return [];

  const existingKeys = new Set(groups.map((group) => `${group.line} ${normalizeText(group.destination)}`));
  const existingDirections = new Set(groups.map((group) => group.directionKey).filter(Boolean));

  return selectedStation.lines.flatMap((line) => {
    return (lineTerminals[line] || [])
      .filter((destinationCode) => isReachableDirection(line, selectedStation.code, destinationCode))
      .flatMap((destinationCode) => {
        const destination = destinationLabel(destinationCode);
        const existingDirection = existingDirections.has(trainDirectionKey({ line, destination, destinationCode }));
        if (existingDirection) return [];
        if (existingKeys.has(`${line} ${normalizeText(destination)}`)) return [];
        return estimateArrivals(line, selectedStation.code, destinationCode);
      });
  });
}

function groupByDestination(items, { includeEstimates = true } = {}) {
  const groups = new Map();

  const liveTrains = items
    .flatMap((item) => expandTrainItem(item));
  liveTrains.forEach((train) => {
    const key = trainDirectionKey(train);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(train);
  });

  if (includeEstimates) {
    estimatedTrainsForMissingGroups([...groups.entries()].map(([directionKey, group]) => ({
      directionKey,
      line: group[0]?.line || "",
      destination: destinationListLabel(group),
    }))).forEach((train) => {
      const key = trainDirectionKey(train);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(train);
    });
  }

  return [...groups.entries()].map(([, group]) => ({
    line: group[0]?.line || "",
    destination: destinationListLabel(group),
    source: group.some((train) => train.source === "live") ? "live" : "estimated",
    trains: group
      .sort((a, b) => (a.seconds ?? a.minutes ?? 99999) - (b.seconds ?? b.minutes ?? 99999))
      .slice(0, 3),
  }));
}

function formatWait(train) {
  if (train.seconds === 0) return t("now");
  if (train.seconds != null) {
    const minutes = Math.floor(train.seconds / 60);
    const seconds = train.seconds % 60;
    if (minutes === 0) return currentLanguage === "en" ? `${seconds} sec` : `${seconds} seg`;
    return currentLanguage === "en" ? `${minutes} min ${seconds.toString().padStart(2, "0")} sec` : `${minutes} min ${seconds.toString().padStart(2, "0")} seg`;
  }
  if (train.minutes === 0) return t("now");
  if (train.minutes != null) return `${train.minutes} min`;
  if (train.time) return train.time;
  return "-";
}

function waitColorClass(train) {
  const seconds = train.seconds ?? (train.minutes != null ? train.minutes * 60 : null);

  if (seconds == null || seconds > 5 * 60) return "";
  if (seconds >= 3 * 60) return "soon";
  return "now";
}

function renderTrains(payload) {
  const groups = groupByDestination(asArray(payload));
  const hasLive = groups.some((group) => group.source === "live");
  const hasEstimated = groups.some((group) => group.source === "estimated");

  if (!groups.length) {
    trains.className = "trains empty";
    trains.innerHTML = `<p>${t("emptyNoTimes")}</p>`;
    return;
  }

  trains.className = "trains";
  const labels = [currentLanguage === "en" ? "Next" : "Próximo", t("following"), t("third")];
  trains.innerHTML = groups
    .map((group) => `
      <article class="direction ${group.source === "estimated" ? "estimated" : "live"}">
        <div class="direction-header">
          <strong class="direction-title" aria-label="${group.line} ${t("direction")} ${group.destination}">
            <span class="selected-line ${lineClass[group.line] || ""}" aria-hidden="true"></span>
            <span>${t("direction")} - ${group.destination}</span>
          </strong>
          <span class="source-badge ${group.source === "estimated" ? "estimated" : "live"}">
            ${group.source === "estimated" ? t("estimated") : t("liveTime")}
          </span>
        </div>
        ${group.trains
          .map((train, index) => {
            const followId = train.source === "live" ? liveMapTrainIdForPrediction(train) : "";

            return `
              <div class="train-row">
                <div>
                  <strong>${labels[index] || t("prediction", { number: index + 1 })} - ${train.destination}</strong>
                  ${train.source === "estimated" ? `<div class="train-meta">${t("estimatedBySchedule")}</div>` : ""}
                </div>
                <div class="train-actions">
                  <div class="time ${waitColorClass(train)}">${formatWait(train)}</div>
                  ${followId ? `
                    <button class="follow-train-button" type="button" data-follow-train="${escapeHtml(followId)}" data-follow-station="${escapeHtml(selectedStation?.code || "")}">
                      <svg class="follow-train-button__icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 18 18 6"></path>
                        <path d="M9 6h9v9"></path>
                      </svg>
                      <span>${escapeHtml(t("followTrain"))}</span>
                    </button>
                  ` : ""}
                </div>
              </div>
            `;
          })
          .join("")}
      </article>
    `)
    .join("");

  if (hasLive && hasEstimated) {
    setNotice(t("someEstimatedNotice"));
  } else if (hasEstimated) {
    setNotice(t("realtimeUnavailableNotice"));
  }
}

function setNotice(message) {
  notice.hidden = !message;
  notice.textContent = message || "";
}

function setUpdated(state) {
  const ok = state === true || state === "live" || state === "mixed";
  syncDot.classList.toggle("ok", ok);
  syncDot.classList.toggle("estimated", state === "estimated" || state === "mixed");
  lastUpdated.textContent = ok
    ? t("updatedAt", { time: new Date().toLocaleTimeString(currentLanguage === "en" ? "en-GB" : "pt-PT", { hour: "2-digit", minute: "2-digit" }) })
    : state === "estimated"
      ? t("estimatedShowing")
    : t("noRealtimeData");
}

async function loadStation() {
  if (!selectedStation) return;

  results.classList.add("visible");
  reloadButton.disabled = true;
  selectedName.textContent = selectedStation.name;
  renderSelectedLines(selectedStation);
  setNotice("");

  if (activeNetwork.dataMode === "estimated") {
    renderTrains([]);
    setUpdated("estimated");
    setNotice(t("portoEstimatedNotice"));
    reloadButton.disabled = false;
    return;
  }

  try {
    const response = await fetch(activeNetwork.waitingPath(selectedStation.code));
    const data = await response.json();

    if (!response.ok) {
      throw data;
    }

    renderTrains(data);
    const renderedGroups = groupByDestination(asArray(data));
    const hasLive = renderedGroups.some((group) => group.source === "live");
    const hasEstimated = renderedGroups.some((group) => group.source === "estimated");
    setUpdated(hasLive && hasEstimated ? "mixed" : hasLive ? "live" : "estimated");
  } catch (error) {
    renderTrains([]);
    setUpdated("estimated");
    setNotice(t("apiFallbackNotice"));
  } finally {
    reloadButton.disabled = false;
  }
}

async function loadLineStatus() {
  if (!activeNetwork) return;

  if (activeNetwork.dataMode === "estimated") {
    lineStatus.innerHTML = activeNetwork.statusLines
      .map((line) => `
        <div class="status-card">
          <div class="status-top">
            <span class="selected-line ${lineClass[line] || ""}"></span>
            <span class="status-code">${t("line")} ${line}</span>
          </div>
          <div class="status-state">
            <span class="status-led"></span>
            <strong>${t("estimated")}</strong>
          </div>
          <span class="status-note">${currentLanguage === "en" ? "local GTFS data" : "dados GTFS locais"}</span>
        </div>
      `)
      .join("");
    return;
  }

  try {
    const response = await fetch("/api/status");
    const data = await response.json();
    const status = data.resposta || {};
    const lines = [
      ["Azul", status.azul],
      ["Amarela", status.amarela],
      ["Verde", status.verde],
      ["Vermelha", status.vermelha],
    ];
    const disruptedLines = lines.filter(([, value]) => !isLineOperational(value));

    renderLineStatusCards(lines, lineStatus);

    if (isLisbonFullServiceOutage(lines)) {
      showFullServiceOutage(lines);
      return;
    }

    clearFullServiceOutage();

    if (!serviceAlertShown && disruptedLines.length) {
      showServiceAlert(disruptedLines);
    }
  } catch {
    lineStatus.innerHTML = "";
  }
}

function renderLineStatusCards(lines, target) {
  target.innerHTML = lines
    .map(([line, value]) => {
      const reason = formatLineReason(value);

      return `
        <div class="status-card${isLineOperational(value) ? "" : " disrupted"}">
          <div class="status-top">
            <span class="selected-line ${lineClass[line]}"></span>
            <span class="status-code">${escapeHtml(line)}</span>
          </div>
          <div class="status-state">
            <span class="status-led"></span>
            <strong>${escapeHtml(formatLineStatus(value))}</strong>
          </div>
          ${reason ? `<p class="status-detail">${escapeHtml(reason)}</p>` : ""}
          <span class="status-note">${isLineOperational(value) ? t("statusNormal") : t("statusAttention")}</span>
        </div>
      `;
    })
    .join("");
}

function isLineOperational(value) {
  return String(value || "").trim().toLowerCase() === "ok";
}

function isLineInterrupted(value) {
  const normalized = normalizeText(String(value || ""));
  return /interromp|interrup|suspend|parad|sem circul|encerr|fora de servico/.test(normalized);
}

function isLisbonFullServiceOutage(lines) {
  return activeNetwork?.id === "lisbon"
    && lines.length === activeNetwork.statusLines.length
    && lines.every(([, value]) => isLineInterrupted(value));
}

function formatLineStatus(value) {
  const text = String(value || (currentLanguage === "en" ? "Unavailable" : "Indisponível")).trim();
  const normalized = normalizeText(text);

  if (normalized === "ok") return t("operational");
  if (isLineInterrupted(value)) return t("statusInterrupted");
  if (/condicion|atras|perturb|problema/.test(normalized)) return t("statusDelayed");

  return text;
}

function formatLineReason(value) {
  const text = String(value || "").trim();
  if (!text || isLineOperational(text)) return "";
  if (text === formatLineStatus(text)) return "";
  return text;
}

function showFullServiceOutage(lines) {
  serviceAlert.hidden = true;
  serviceAlertShown = true;
  clearSelectedStation();
  renderLineStatusCards(lines, outageLineStatus);
  outageUpdated.textContent = t("updatedAt", {
    time: new Date().toLocaleTimeString(currentLanguage === "en" ? "en-GB" : "pt-PT", { hour: "2-digit", minute: "2-digit" }),
  });
  appShell.classList.add("outage-mode");
  activateView("outageView", { updateHistory: false });
}

function clearFullServiceOutage() {
  const wasOutageView = appShell.classList.contains("outage-mode")
    && document.querySelector("#outageView")?.classList.contains("active");

  appShell.classList.remove("outage-mode");

  if (wasOutageView && !appShell.hidden) {
    activateView("homeView", { updateHistory: false });
    selectDefaultStation();
  }
}

function showServiceAlert(lines) {
  serviceAlertShown = true;
  serviceAlertBody.innerHTML = lines
    .map(([line, value]) => `
      <div class="service-alert__line">
        <span class="selected-line ${lineClass[line]}"></span>
        <span><strong>${line}</strong> · ${formatLineStatus(value)}</span>
      </div>
    `)
    .join("");
  serviceAlert.hidden = false;
}

function closeServiceAlert() {
  serviceAlert.hidden = true;
}

function setDetailExpanded(toggle, icon, panel, expanded) {
  toggle.setAttribute("aria-expanded", String(expanded));
  icon.textContent = expanded ? "−" : "+";
  panel.hidden = !expanded;
}

function setActiveStationDetail(activePanel) {
  const details = [
    { name: "times", toggle: timesToggle, icon: timesToggleIcon, panel: timesPanel },
    { name: "location", toggle: locationToggle, icon: locationToggleIcon, panel: locationPanel },
    { name: "accessibility", toggle: accessibilityToggle, icon: accessibilityToggleIcon, panel: accessibilityPanel },
  ];
  const shouldOpen = details.find((detail) => detail.name === activePanel)?.panel.hidden ?? false;

  details.forEach((detail) => {
    setDetailExpanded(detail.toggle, detail.icon, detail.panel, shouldOpen && detail.name === activePanel);
  });
}

function resetStationDetails() {
  setDetailExpanded(timesToggle, timesToggleIcon, timesPanel, true);
  setDetailExpanded(locationToggle, locationToggleIcon, locationPanel, false);
  setDetailExpanded(accessibilityToggle, accessibilityToggleIcon, accessibilityPanel, false);
}

function updateLocation(station) {
  const query = encodeURIComponent(mapQuery(station));

  locationCard.hidden = false;
  locationMap.src = `https://www.google.com/maps?q=${query}&output=embed`;
  openMapsLink.href = `https://www.google.com/maps/search/?api=1&query=${query}`;
  openMapsLink.setAttribute("aria-label", t("openStationMaps", { name: station.name }));
}

function accessibilityDetails(station) {
  if (activeNetwork.id === "porto") {
    return {
      full: true,
      route: t("accessibilityRoutePorto"),
      boarding: t("accessibilityBoardingPorto"),
      information: t("accessibilityInformationPorto"),
      source: "https://www.metrodoporto.pt/pages/316",
    };
  }

  const full = !lisbonLimitedAccessibilityStations.has(station.code);
  return {
    full,
    route: full ? t("accessibilityRouteLisbon") : t("accessibilityRouteLisbonLimited"),
    boarding: full ? t("accessibilityBoardingLisbon") : t("accessibilityLimitedDescription"),
    information: t("accessibilityInformationLisbon"),
    source: `https://www.metrolisboa.pt/viajar/${slugify(station.name)}/`,
  };
}

function updateAccessibility(station) {
  const details = accessibilityDetails(station);
  const statusClass = details.full ? "full" : "limited";
  const statusLabel = details.full ? t("accessibilityFull") : t("accessibilityLimited");
  const description = details.full ? t("accessibilityFullDescription") : t("accessibilityLimitedDescription");

  accessibilityCard.hidden = false;
  accessibilityContent.innerHTML = `
    <div class="accessibility-status ${statusClass}">
      <span class="accessibility-status__dot" aria-hidden="true"></span>
      <div>
        <strong>${escapeHtml(statusLabel)}</strong>
        <p>${escapeHtml(description)}</p>
      </div>
    </div>
    <dl class="accessibility-list">
      <div>
        <dt>${escapeHtml(t("accessibilityLiftAvailability"))}</dt>
        <dd id="elevatorOperationality" class="elevator-operationality">
          <span class="elevator-state-dot loading" aria-hidden="true"></span>
          <span>${escapeHtml(activeNetwork.id === "lisbon" ? t("accessibilityLiftLoading") : t("accessibilityLiftNoData"))}</span>
        </dd>
      </div>
      <div>
        <dt>${escapeHtml(t("accessibilityRoute"))}</dt>
        <dd>${escapeHtml(details.route)}</dd>
      </div>
      <div>
        <dt>${escapeHtml(t("accessibilityBoarding"))}</dt>
        <dd>${escapeHtml(details.boarding)}</dd>
      </div>
      <div>
        <dt>${escapeHtml(t("accessibilityInformation"))}</dt>
        <dd>${escapeHtml(details.information)}</dd>
      </div>
    </dl>
    <p class="accessibility-warning">${escapeHtml(t("accessibilityWarning"))}</p>
    <a class="accessibility-source" href="${escapeHtml(details.source)}" target="_blank" rel="noreferrer">
      ${escapeHtml(t("accessibilitySource"))}
    </a>
  `;

  if (activeNetwork.id === "lisbon") loadElevatorOperationality(station);
}

function elevatorStatusForStation(payload, station) {
  const stationKey = stationMatchKey(station.name);
  return payload?.stations?.find((item) => stationMatchKey(item.name) === stationKey) || null;
}

function renderElevatorOperationality(station, status) {
  if (selectedStation?.code !== station.code) return;

  const target = document.querySelector("#elevatorOperationality");
  if (!target) return;

  if (!status) {
    target.className = "elevator-operationality unavailable";
    target.innerHTML = `
      <span class="elevator-state-dot unavailable" aria-hidden="true"></span>
      <span>${escapeHtml(t("accessibilityLiftNone"))}</span>
    `;
    return;
  }

  const disrupted = status.outOfService > 0;
  const detail = disrupted ? ` · ${t("accessibilityLiftOutOfService", { count: status.outOfService })}` : "";
  target.className = `elevator-operationality ${disrupted ? "disrupted" : "operational"}`;
  target.innerHTML = `
    <div class="elevator-summary">
      <span class="elevator-state-dot ${disrupted ? "disrupted" : "operational"}" aria-hidden="true"></span>
      <span>
        <strong>${escapeHtml(t("accessibilityLiftOperational", status))}</strong>${escapeHtml(detail)}
      </span>
    </div>
    <div class="elevator-equipment">
      <div class="elevator-equipment__heading" aria-hidden="true">
        <span>${escapeHtml(t("accessibilityLiftEquipment"))}</span>
        <span>${escapeHtml(t("accessibilityLiftLocation"))}</span>
        <span>${escapeHtml(t("accessibilityLiftState"))}</span>
      </div>
      ${status.equipment.map((item) => {
        const stateLabel = item.operational ? t("operational") : t("accessibilityOutOfService");
        const stateClass = item.operational ? "operational" : "disrupted";
        return `
          <div class="elevator-equipment__row">
            <strong class="elevator-equipment__number">
              <span class="elevator-symbol" aria-hidden="true">
                <img src="/elevator.svg" alt="" />
              </span>
              ${escapeHtml(currentLanguage === "en" ? `Lift ${item.number}` : `Elevador ${item.number}`)}
            </strong>
            <span class="elevator-equipment__location">${escapeHtml(item.location)}</span>
            <span class="elevator-equipment__state ${stateClass}">
              <span>${escapeHtml(stateLabel)}</span>
              <span class="elevator-state-dot ${stateClass}" aria-hidden="true"></span>
            </span>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

async function loadElevatorOperationality(station) {
  const target = document.querySelector("#elevatorOperationality");
  if (!target) return;

  try {
    if (Date.now() - elevatorStatusFetchedAt >= ELEVATOR_STATUS_CACHE_MS) {
      elevatorStatusPromise = null;
    }

    elevatorStatusPromise ||= fetch("/api/elevators").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw data;
      elevatorStatusFetchedAt = Date.now();
      return data;
    }).catch((error) => {
      elevatorStatusPromise = null;
      elevatorStatusFetchedAt = 0;
      throw error;
    });

    const payload = await elevatorStatusPromise;
    renderElevatorOperationality(station, elevatorStatusForStation(payload, station));
  } catch {
    if (selectedStation?.code !== station.code) return;
    target.className = "elevator-operationality unavailable";
    target.innerHTML = `
      <span class="elevator-state-dot unavailable" aria-hidden="true"></span>
      <span>${escapeHtml(t("accessibilityLiftUnavailable"))}</span>
    `;
  }
}

function clearSelectedStation() {
  selectedStation = null;
  stationSearch.value = "";
  stationSelect.value = "";
  results.classList.remove("visible");
  timesCard.hidden = true;
  locationCard.hidden = true;
  accessibilityCard.hidden = true;
  defaultStationButton.disabled = true;
  locationMap.removeAttribute("src");
  openMapsLink.href = "#";
  accessibilityContent.innerHTML = "";
  resetStationDetails();
  setNotice("");
  renderFavorites();
  syncDot.classList.remove("ok", "estimated");
  resetSelectionText();

  if (refreshTimer) window.clearInterval(refreshTimer);
  refreshTimer = null;
  updateDocumentTitle();
}

function selectStation(code, { updateHistory = true } = {}) {
  selectedStation = stations.find((station) => station.code === code);
  if (!selectedStation) return;

  stationSearch.value = selectedStation.name;
  stationSelect.value = selectedStation.code;
  renderFavorites();
  renderNetworkMap();
  defaultStationButton.disabled = false;
  timesCard.hidden = false;
  updateLocation(selectedStation);
  updateAccessibility(selectedStation);
  resetStationDetails();
  loadStation();
  updateDocumentTitle();
  if (updateHistory) pushUrl(pathForRoute({ station: selectedStation }));

  if (refreshTimer) window.clearInterval(refreshTimer);
  refreshTimer = window.setInterval(loadStation, 20000);
}

function activateView(viewId, { clearStation = viewId === "homeView", updateHistory = true } = {}) {
  if (clearStation || viewId !== "homeView") {
    clearSelectedStation();
  }
  if (viewId !== "mapView" || updateHistory) {
    liveMapState.followedTrainId = "";
    liveMapState.followedStationCode = "";
    liveMapState.selectedTrainId = "";
    liveMapState.followedTrainCentered = false;
  }
  if (viewId !== "journeyView" && journeyRefreshTimer) {
    window.clearInterval(journeyRefreshTimer);
    journeyRefreshTimer = null;
  }

  menuItems.forEach((item) => {
    const isActive = item.dataset.view === viewId;
    item.classList.toggle("active", isActive);
    item.toggleAttribute("aria-current", isActive);
  });

  views.forEach((view) => {
    view.classList.toggle("active", view.id === viewId);
  });

  syncLiveMapPolling();
  updateDocumentTitle();
  if (updateHistory && activeNetwork) pushUrl(pathForRoute({ viewId }));
}

menuItems.forEach((item) => {
  item.addEventListener("click", (event) => {
    event.preventDefault();
    activateView(item.dataset.view);
  });
});

journeyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  cancelJourneyDestinationSuggestions();
  planJourney();
});

[journeyOrigin, journeyDestination].forEach((field) => {
  field.addEventListener("input", () => {
    journeyResults.hidden = true;
    journeyError.hidden = true;
    currentJourney = null;
    if (journeyRefreshTimer) window.clearInterval(journeyRefreshTimer);
    journeyRefreshTimer = null;
  });
});

journeyDestination.addEventListener("input", scheduleJourneyDestinationSearch);

journeyDestination.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" && journeyDestinationSuggestions.length) {
    event.preventDefault();
    setJourneyDestinationActiveIndex(journeyDestinationActiveIndex + 1);
  } else if (event.key === "ArrowUp" && journeyDestinationSuggestions.length) {
    event.preventDefault();
    setJourneyDestinationActiveIndex(journeyDestinationActiveIndex - 1);
  } else if (event.key === "Enter" && journeyDestinationActiveIndex >= 0) {
    event.preventDefault();
    selectJourneyDestinationSuggestion(journeyDestinationActiveIndex);
  } else if (event.key === "Escape") {
    cancelJourneyDestinationSuggestions();
  }
});

journeyDestination.addEventListener("focus", () => {
  if (journeyDestinationSuggestions.length) {
    journeyDestinationOptions.hidden = false;
    journeyDestination.setAttribute("aria-expanded", "true");
  }
});

journeyDestination.addEventListener("blur", () => {
  window.setTimeout(cancelJourneyDestinationSuggestions, 120);
});

journeyDestinationOptions.addEventListener("mousedown", (event) => {
  event.preventDefault();
});

journeyDestinationOptions.addEventListener("click", (event) => {
  const option = event.target.closest("[data-destination-index]");
  if (!option) return;
  selectJourneyDestinationSuggestion(Number(option.dataset.destinationIndex));
});

networkMap.addEventListener("click", (event) => {
  const lineFilterButton = event.target.closest("[data-map-line-filter]");
  if (lineFilterButton) {
    const lineFilter = lineFilterButton.dataset.mapLineFilter || "all";
    liveMapState.lineFilter = lineFilter;
    liveMapState.followedTrainId = "";
    liveMapState.followedStationCode = "";
    liveMapState.followedTrainCentered = false;

    const selectedTrain = liveMapState.trains.find((train) => train.id === liveMapState.selectedTrainId);
    if (selectedTrain && !liveMapLineMatches(selectedTrain.line, lineFilter)) {
      liveMapState.selectedTrainId = "";
    }

    renderNetworkMap();
    return;
  }

  const zoomButton = event.target.closest("[data-map-zoom]");
  if (zoomButton) {
    const direction = zoomButton.dataset.mapZoom === "in" ? 1 : -1;
    setLiveMapZoom(liveMapState.zoom + direction * LIVE_MAP_ZOOM_STEP);
    return;
  }

  const trainElement = event.target.closest("[data-map-train]");
  if (trainElement) {
    event.preventDefault();
    selectLiveMapTrain(trainElement.dataset.mapTrain);
    return;
  }

  if (event.target.closest("[data-live-map-close]")) {
    closeLiveTrainDetails();
    return;
  }

  const stationElement = event.target.closest("[data-map-station]");
  if (!stationElement) return;

  activateView("homeView", { clearStation: false, updateHistory: false });
  selectStation(stationElement.dataset.mapStation);
});

networkMap.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;

  const trainElement = event.target.closest("[data-map-train]");
  if (trainElement) {
    event.preventDefault();
    selectLiveMapTrain(trainElement.dataset.mapTrain);
    return;
  }

  const stationElement = event.target.closest("[data-map-station]");
  if (!stationElement) return;

  event.preventDefault();
  activateView("homeView", { clearStation: false, updateHistory: false });
  selectStation(stationElement.dataset.mapStation);
});

trains.addEventListener("click", (event) => {
  const followButton = event.target.closest("[data-follow-train]");
  if (!followButton) return;

  followTrain(followButton.dataset.followTrain, followButton.dataset.followStation);
});

serviceAlertClose.addEventListener("click", closeServiceAlert);

serviceAlert.addEventListener("click", (event) => {
  if (event.target === serviceAlert) closeServiceAlert();
});

timesToggle.addEventListener("click", () => {
  setActiveStationDetail("times");
});

locationToggle.addEventListener("click", () => {
  setActiveStationDetail("location");
});

accessibilityToggle.addEventListener("click", () => {
  setActiveStationDetail("accessibility");
  if (!accessibilityPanel.hidden && selectedStation && activeNetwork.id === "lisbon") {
    loadElevatorOperationality(selectedStation);
  }
});

stationSearch.addEventListener("change", () => {
  const station = findStation(stationSearch.value);
  if (station) selectStation(station.code);
});

stationSelect.addEventListener("change", () => {
  if (stationSelect.value) selectStation(stationSelect.value);
});

stationSearch.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;

  event.preventDefault();
  const station = findStation(stationSearch.value);
  if (station) selectStation(station.code);
});

reloadButton.addEventListener("click", loadStation);
[themeToggle, themeToggleOutage].forEach((button) => {
  button.addEventListener("click", () => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
});
[languageToggle, languageToggleChoice, languageToggleOutage].forEach((button) => {
  button.addEventListener("click", () => {
    setLanguage(currentLanguage === "en" ? "pt" : "en");
  });
});
nearestButton.addEventListener("click", useNearestStation);
defaultStationButton.addEventListener("click", saveDefaultStation);
favoriteToggle.addEventListener("click", toggleSelectedFavorite);
favoritesList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-station]");
  if (button) selectStation(button.dataset.station);
});
networkOptions.forEach((button) => {
  button.addEventListener("click", () => selectNetwork(button.dataset.network));
});
[networkSwitch, networkSwitchOutage].forEach((button) => {
  button.addEventListener("click", showNetworkChoice);
});
window.addEventListener("popstate", () => {
  applyRoute();
});

window.addEventListener("resize", () => {
  if (activeViewId() !== "mapView") return;
  applyLiveMapZoom({ preserveCenter: true });
});

setLanguage(preferredLanguage(), { persist: Boolean(window.localStorage.getItem("metro-language")) });
setTheme(preferredTheme(), { persist: Boolean(window.localStorage.getItem("metro-theme")) });
applyRoute();
window.setInterval(loadLineStatus, 60000);
window.setInterval(applyAutomaticTheme, AUTOMATIC_THEME_REFRESH_MS);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}
