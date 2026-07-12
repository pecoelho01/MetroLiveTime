// Estado transitório da interface, mapa e planeador.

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
let nearestButtonLabel = nearestButton?.textContent || "Usar estação mais próxima";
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
