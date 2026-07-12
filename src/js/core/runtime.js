// Rede ativa e constantes de cálculo partilhadas pelas funcionalidades.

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
