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
  Azul: ["RB", "AS", "AF", "PO", "CA", "CM", "LA", "JZ", "PE", "SS", "MP", "PA", "AV", "RE", "BC", "TP", "SP"],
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

const networkConfigs = {
  lisbon: {
    id: "lisbon",
    label: "Metro de Lisboa",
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
const locationCard = document.querySelector("#locationCard");
const locationToggle = document.querySelector("#locationToggle");
const locationToggleIcon = document.querySelector("#locationToggleIcon");
const locationPanel = document.querySelector("#locationPanel");
const locationMap = document.querySelector("#locationMap");
const openMapsLink = document.querySelector("#openMapsLink");
const themeToggle = document.querySelector("#themeToggle");
const nearestButton = document.querySelector("#nearestButton");
const createWidgetButton = document.querySelector("#createWidgetButton");
const defaultStationButton = document.querySelector("#defaultStationButton");
const themeColor = document.querySelector("#themeColor");
const favoritesCard = document.querySelector("#favoritesCard");
const favoriteToggle = document.querySelector("#favoriteToggle");
const favoritesList = document.querySelector("#favoritesList");
const languageToggle = document.querySelector("#languageToggle");
const languageToggleChoice = document.querySelector("#languageToggleChoice");
const widgetDialog = document.querySelector("#widgetDialog");
const widgetDialogStation = document.querySelector("#widgetDialogStation");
const widgetUrl = document.querySelector("#widgetUrl");
const openWidgetLink = document.querySelector("#openWidgetLink");
const copyWidgetLink = document.querySelector("#copyWidgetLink");
const widgetDialogClose = document.querySelector("#widgetDialogClose");
const signedOutAccount = document.querySelector("#signedOutAccount");
const signedInAccount = document.querySelector("#signedInAccount");
const googleLogoutButton = document.querySelector("#googleLogoutButton");
const googleButtonMount = document.querySelector("#googleButtonMount");
const googleLoginStatus = document.querySelector("#googleLoginStatus");
const accountFavoritesCount = document.querySelector("#accountFavoritesCount");
const accountDefaultStation = document.querySelector("#accountDefaultStation");

let selectedStation = null;
let refreshTimer = null;
let serviceAlertShown = false;
let nearestButtonLabel = nearestButton.textContent;
let favoriteStations = [];
let currentLanguage = "pt";
let googleAccessToken = "";
let googleTokenClient = null;
let googlePrefsFileId = "";
let googleSyncStatus = "";
let googleSyncQueue = Promise.resolve();
const GOOGLE_CLIENT_ID = "824521911571-liuq87ovap600trfne8f7nc5pbdetrtf.apps.googleusercontent.com";
const GOOGLE_DRIVE_APPDATA_SCOPE = "https://www.googleapis.com/auth/drive.appdata";
const GOOGLE_PREFS_FILE_NAME = "metrolivetime-preferences.json";
const GOOGLE_PREFS_FILE_MIME = "application/json";

const translations = {
  pt: {
    accountEyebrow: "Conta",
    accountFavoritesLabel: "Favoritos na conta",
    accountMenu: "Conta",
    accountText: "Entra com a tua conta Google para guardar favoritos e abrir automaticamente a tua estação habitual.",
    accountTitle: "Entrar no MetroLiveTime",
    aboutMenu: "Sobre",
    aboutText1: "Este site foi criado para consultar rapidamente os próximos metros em Lisboa e no Porto, com uma interface simples e focada no essencial.",
    aboutText2: "Projeto independente, usando dados disponibilizados pelas APIs e fontes abertas dos operadores.",
    addFavorite: "Adicionar aos favoritos",
    addFavoriteAria: "Adicionar estação aos favoritos",
    apiFallbackNotice: "Não foi possível carregar tempos reais. A mostrar estimativas por horário/intervalo até a API oficial voltar a responder.",
    chooseStation: "Escolher estação",
    copyWidgetLink: "Copiar link",
    createdBy: "Criado por Pedro Coelho",
    createWidgetButton: "Criar widget",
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
    googleAccountName: "Conta Google",
    googleAccountStatus: "Sessão iniciada neste dispositivo",
    googleLoginLoading: "A carregar login Google...",
    googleLoginReady: "Usa a janela segura da Google para iniciar sessão.",
    googleLoginUnavailable: "Não foi possível carregar o login Google. Confirma as origens autorizadas no Google Cloud.",
    googleSyncActive: "Preferências sincronizadas com Google Drive",
    googleSyncLoading: "A sincronizar preferências...",
    googleSyncUnavailable: "Sessão iniciada. Sincronização Google indisponível neste momento.",
    homeMenu: "Início",
    homeTitle: "Próximos metros",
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
    mapTitle: "Mapa da estação selecionada",
    nearestButton: "Usar estação mais próxima",
    nearestFound: ({ name, distance }) => `Estação mais próxima: ${name}, a cerca de ${distance}.`,
    networkChoiceTitle: "Escolhe a rede",
    networkStatus: "Estado da rede",
    noNearestStation: "Sem estação encontrada",
    noRealtimeData: "Sem dados reais",
    now: "Agora",
    openMaps: "Abrir no Google Maps",
    openWidgetButton: "Abrir widget",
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
    updatedAt: ({ time }) => `Atualizado ${time}`,
    understoodButton: "Entendi",
    widgetCopied: "Link copiado",
    widgetDialogEyebrow: "Widget",
    widgetDialogStation: ({ network, station }) => `${network} · ${station}`,
    widgetDialogText: "Abre este painel no telemóvel e usa Partilhar > Adicionar ao ecrã principal. O painel atualiza os tempos automaticamente quando é aberto.",
    widgetDialogTitle: "Adicionar ao ecrã inicial",
  },
  en: {
    accountEyebrow: "Account",
    accountFavoritesLabel: "Account favorites",
    accountMenu: "Account",
    accountText: "Sign in with your Google account to save favorites and automatically open your usual station.",
    accountTitle: "Sign in to MetroLiveTime",
    aboutMenu: "About",
    aboutText1: "This site was created to quickly check the next metro arrivals in Lisbon and Porto, with a simple interface focused on what matters.",
    aboutText2: "Independent project using data made available by operator APIs and open sources.",
    addFavorite: "Add to favorites",
    addFavoriteAria: "Add station to favorites",
    apiFallbackNotice: "Real-time arrivals could not be loaded. Showing schedule/headway estimates until the official API responds again.",
    chooseStation: "Choose station",
    copyWidgetLink: "Copy link",
    createdBy: "Created by Pedro Coelho",
    createWidgetButton: "Create widget",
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
    googleAccountName: "Google account",
    googleAccountStatus: "Signed in on this device",
    googleLoginLoading: "Loading Google sign-in...",
    googleLoginReady: "Use Google's secure window to sign in.",
    googleLoginUnavailable: "Google sign-in could not be loaded. Check the authorized origins in Google Cloud.",
    googleSyncActive: "Preferences synced with Google Drive",
    googleSyncLoading: "Syncing preferences...",
    googleSyncUnavailable: "Signed in. Google sync is unavailable right now.",
    homeMenu: "Home",
    homeTitle: "Next metros",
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
    mapTitle: "Selected station map",
    nearestButton: "Use nearest station",
    nearestFound: ({ name, distance }) => `Nearest station: ${name}, about ${distance} away.`,
    networkChoiceTitle: "Choose network",
    networkStatus: "Network status",
    noNearestStation: "No station found",
    noRealtimeData: "No real-time data",
    now: "Now",
    openMaps: "Open in Google Maps",
    openWidgetButton: "Open widget",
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
    updatedAt: ({ time }) => `Updated ${time}`,
    understoodButton: "Got it",
    widgetCopied: "Link copied",
    widgetDialogEyebrow: "Widget",
    widgetDialogStation: ({ network, station }) => `${network} · ${station}`,
    widgetDialogText: "Open this panel on your phone and use Share > Add to Home Screen. The panel refreshes arrivals automatically when opened.",
    widgetDialogTitle: "Add to Home Screen",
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

  [languageToggle, languageToggleChoice].forEach((button) => {
    if (!button) return;
    button.textContent = t("languageButton");
    button.setAttribute("aria-label", t("languageAria"));
    button.title = t("languageAria");
  });

  nearestButtonLabel = t("nearestButton");
  if (!nearestButton.disabled) nearestButton.textContent = nearestButtonLabel;
  copyWidgetLink.textContent = t("copyWidgetLink");
  if (!isGoogleAccountConnected() && googleLoginStatus) {
    googleLoginStatus.textContent = window.google?.accounts?.id ? t("googleLoginReady") : t("googleLoginLoading");
  }
}

function setLanguage(language, { persist = true } = {}) {
  currentLanguage = language === "en" ? "en" : "pt";
  if (persist) window.localStorage.setItem("metro-language", currentLanguage);
  applyTranslatedDom();
  setTheme(document.documentElement.dataset.theme || preferredTheme(), { persist: false });

  if (activeNetwork) {
    renderStationOptions();
    renderFavorites();
    renderAccountState();
    loadLineStatus();
  }

  if (selectedStation) {
    selectedName.textContent = selectedStation.name;
    updateLocation(selectedStation);
    loadStation();
  } else {
    resetSelectionText();
  }
}

function isGoogleAccountConnected() {
  return window.localStorage.getItem("metro-google-account") === "connected";
}

function googleAccountProfile() {
  try {
    return JSON.parse(window.localStorage.getItem("metro-google-profile") || "{}");
  } catch {
    return {};
  }
}

function setGoogleSyncStatus(statusKey) {
  googleSyncStatus = statusKey;
  renderAccountState();
}

function validStationCode(networkId, code) {
  const config = networkConfigs[networkId] || networkConfigs.lisbon;
  return Boolean(code && config.stations.some((station) => station.code === code));
}

function validFavoriteCodes(networkId, codes) {
  const config = networkConfigs[networkId] || networkConfigs.lisbon;
  if (!Array.isArray(codes)) return [];
  return [...new Set(codes)].filter((code) => config.stations.some((station) => station.code === code));
}

function readLocalNetworkPreferences(networkId) {
  const favorites = loadFavoriteCodes(accountFavoriteStorageKey(networkId), networkConfigs[networkId].stations);
  const defaultStation = window.localStorage.getItem(defaultStationStorageKey(networkId)) || "";

  return {
    favorites: validFavoriteCodes(networkId, favorites),
    defaultStation: validStationCode(networkId, defaultStation) ? defaultStation : "",
  };
}

function readLocalPreferences() {
  return Object.fromEntries(
    Object.keys(networkConfigs).map((networkId) => [networkId, readLocalNetworkPreferences(networkId)]),
  );
}

function normalizeRemotePreferences(remote = {}) {
  const remoteNetworks = remote.networks && typeof remote.networks === "object" ? remote.networks : {};

  return Object.fromEntries(
    Object.keys(networkConfigs).map((networkId) => {
      const networkPrefs = remoteNetworks[networkId] || {};
      return [networkId, {
        favorites: validFavoriteCodes(networkId, networkPrefs.favorites),
        defaultStation: validStationCode(networkId, networkPrefs.defaultStation) ? networkPrefs.defaultStation : "",
      }];
    }),
  );
}

function hasRemotePreferencesFile(remote) {
  return Boolean(remote?.networks && typeof remote.networks === "object");
}

function cachePreferences(preferences) {
  Object.entries(preferences).forEach(([networkId, networkPrefs]) => {
    window.localStorage.setItem(
      accountFavoriteStorageKey(networkId),
      JSON.stringify(validFavoriteCodes(networkId, networkPrefs.favorites)),
    );

    if (validStationCode(networkId, networkPrefs.defaultStation)) {
      window.localStorage.setItem(defaultStationStorageKey(networkId), networkPrefs.defaultStation);
    } else {
      window.localStorage.removeItem(defaultStationStorageKey(networkId));
    }
  });

  if (activeNetwork) {
    favoriteStations = loadFavoriteStations();
    renderFavorites();
    renderAccountState();
  }
}

function preferencesPayload(preferences = readLocalPreferences()) {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    networks: preferences,
  };
}

function requestGoogleDriveToken(prompt = "") {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) {
      reject(new Error("google_oauth_unavailable"));
      return;
    }

    if (!googleTokenClient) {
      googleTokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: GOOGLE_DRIVE_APPDATA_SCOPE,
        callback: (response) => {
          if (response?.access_token) {
            googleAccessToken = response.access_token;
            resolve(googleAccessToken);
          } else {
            reject(new Error(response?.error || "google_token_unavailable"));
          }
        },
      });
    } else {
      googleTokenClient.callback = (response) => {
        if (response?.access_token) {
          googleAccessToken = response.access_token;
          resolve(googleAccessToken);
        } else {
          reject(new Error(response?.error || "google_token_unavailable"));
        }
      };
    }

    googleTokenClient.requestAccessToken({ prompt });
  });
}

async function googleDriveFetch(url, options = {}) {
  if (!googleAccessToken) await requestGoogleDriveToken();

  let response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${googleAccessToken}`,
    },
  });

  if (response.status === 401) {
    googleAccessToken = "";
    await requestGoogleDriveToken();
    response = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${googleAccessToken}`,
      },
    });
  }

  if (!response.ok) throw new Error(`google_drive_${response.status}`);
  return response;
}

async function findGooglePreferencesFile() {
  if (googlePrefsFileId) return googlePrefsFileId;

  const query = encodeURIComponent(`name='${GOOGLE_PREFS_FILE_NAME}' and 'appDataFolder' in parents and trashed=false`);
  const response = await googleDriveFetch(
    `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${query}&fields=files(id,name,modifiedTime)&pageSize=1`,
  );
  const data = await response.json();
  googlePrefsFileId = data.files?.[0]?.id || "";
  return googlePrefsFileId;
}

async function readGooglePreferences() {
  const fileId = await findGooglePreferencesFile();
  if (!fileId) return {};

  const response = await googleDriveFetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`);
  try {
    return await response.json();
  } catch {
    return {};
  }
}

async function writeGooglePreferences(preferences) {
  const fileId = await findGooglePreferencesFile();
  const body = JSON.stringify(preferencesPayload(preferences));

  if (fileId) {
    await googleDriveFetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
      method: "PATCH",
      headers: { "Content-Type": GOOGLE_PREFS_FILE_MIME },
      body,
    });
    return;
  }

  const boundary = `metro_live_time_${Date.now()}`;
  const multipartBody = [
    `--${boundary}`,
    `Content-Type: application/json; charset=UTF-8`,
    "",
    JSON.stringify({
      name: GOOGLE_PREFS_FILE_NAME,
      parents: ["appDataFolder"],
      mimeType: GOOGLE_PREFS_FILE_MIME,
    }),
    `--${boundary}`,
    `Content-Type: ${GOOGLE_PREFS_FILE_MIME}`,
    "",
    body,
    `--${boundary}--`,
    "",
  ].join("\r\n");

  const response = await googleDriveFetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {
    method: "POST",
    headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
    body: multipartBody,
  });
  const created = await response.json();
  googlePrefsFileId = created.id || "";
}

async function syncPreferencesFromGoogle() {
  if (!isGoogleAccountConnected()) return;

  setGoogleSyncStatus("googleSyncLoading");
  try {
    await requestGoogleDriveToken();
    const remotePayload = await readGooglePreferences();
    const syncedPreferences = hasRemotePreferencesFile(remotePayload)
      ? normalizeRemotePreferences(remotePayload)
      : readLocalPreferences();
    cachePreferences(syncedPreferences);
    await writeGooglePreferences(syncedPreferences);
    setGoogleSyncStatus("googleSyncActive");
    selectDefaultStation();
  } catch {
    setGoogleSyncStatus("googleSyncUnavailable");
  }
}

function queueGooglePreferencesSave() {
  if (!isGoogleAccountConnected()) return;

  googleSyncQueue = googleSyncQueue
    .catch(() => {})
    .then(async () => {
      try {
        await requestGoogleDriveToken();
        await writeGooglePreferences(readLocalPreferences());
        setGoogleSyncStatus("googleSyncActive");
      } catch {
        setGoogleSyncStatus("googleSyncUnavailable");
      }
    });
}

function parseJwtPayload(token) {
  const payload = token.split(".")[1];
  if (!payload) return {};

  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const json = decodeURIComponent(atob(base64)
    .split("")
    .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
    .join(""));
  return JSON.parse(json);
}

function renderAccountState() {
  const connected = isGoogleAccountConnected();
  const profile = googleAccountProfile();
  signedOutAccount.hidden = connected;
  signedInAccount.hidden = !connected;

  signedInAccount.querySelector("strong").textContent = profile.name || t("googleAccountName");
  signedInAccount.querySelector(".account-profile span:last-child").textContent = googleSyncStatus
    ? t(googleSyncStatus)
    : profile.email || t("googleAccountStatus");
  const accountFavorites = activeNetwork ? loadAccountFavoriteStations(activeNetwork.id) : [];
  accountFavoritesCount.textContent = String(accountFavorites.length);
  accountDefaultStation.textContent = defaultStationName() || t("defaultStationEmpty");
}

async function completeGoogleSignIn(profile = {}) {
  window.localStorage.setItem("metro-google-account", "connected");
  window.localStorage.setItem("metro-google-profile", JSON.stringify({
    email: profile.email || "",
    name: profile.name || "",
    picture: profile.picture || "",
    sub: profile.sub || "",
  }));

  if (activeNetwork) {
    favoriteStations = loadFavoriteStations();
    renderFavorites();
    defaultStationButton.disabled = !selectedStation;
    selectDefaultStation();
  }
  renderAccountState();
  await syncPreferencesFromGoogle();
}

function handleGoogleCredential(response) {
  if (!response?.credential) return;
  completeGoogleSignIn(parseJwtPayload(response.credential));
}

function disconnectGoogleAccount() {
  window.localStorage.removeItem("metro-google-account");
  window.localStorage.removeItem("metro-google-profile");
  const tokenToRevoke = googleAccessToken;
  googleAccessToken = "";
  googlePrefsFileId = "";
  googleSyncStatus = "";
  window.google?.accounts?.id?.disableAutoSelect();
  if (tokenToRevoke) window.google?.accounts?.oauth2?.revoke?.(tokenToRevoke, () => {});
  if (activeNetwork) {
    favoriteStations = loadFavoriteStations();
    renderFavorites();
    defaultStationButton.disabled = true;
  }
  renderAccountState();
}

function initializeGoogleSignIn() {
  if (!window.google?.accounts?.id) {
    googleLoginStatus.textContent = t("googleLoginUnavailable");
    return;
  }

  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleGoogleCredential,
    cancel_on_tap_outside: true,
  });
  window.google.accounts.id.renderButton(googleButtonMount, {
    locale: currentLanguage === "en" ? "en" : "pt-PT",
    shape: "rectangular",
    size: "large",
    text: "continue_with",
    theme: document.documentElement.dataset.theme === "dark" ? "filled_black" : "outline",
    width: 260,
  });
  googleLoginStatus.textContent = t("googleLoginReady");

  if (isGoogleAccountConnected()) {
    syncPreferencesFromGoogle();
  }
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
  return isGoogleAccountConnected()
    ? accountFavoriteStorageKey(activeNetwork?.id || "lisbon")
    : localFavoriteStorageKey(activeNetwork?.id || "lisbon");
}

function localFavoriteStorageKey(networkId) {
  return `metro-favorite-stations-${networkId}`;
}

function accountFavoriteStorageKey(networkId) {
  return `metro-account-favorite-stations-${networkId}`;
}

function defaultStationStorageKey(networkId = activeNetwork?.id || "lisbon") {
  return `metro-account-default-station-${networkId}`;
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

function loadAccountFavoriteStations(networkId) {
  const config = networkConfigs[networkId] || networkConfigs.lisbon;
  return loadFavoriteCodes(accountFavoriteStorageKey(networkId), config.stations);
}

function defaultStationName() {
  if (!activeNetwork) return "";
  const code = window.localStorage.getItem(defaultStationStorageKey(activeNetwork.id));
  return stations.find((station) => station.code === code)?.name || "";
}

function selectDefaultStation() {
  if (!isGoogleAccountConnected() || !activeNetwork) return;

  const defaultStationCode = window.localStorage.getItem(defaultStationStorageKey(activeNetwork.id));
  if (defaultStationCode && stations.some((station) => station.code === defaultStationCode)) {
    selectStation(defaultStationCode);
  }
}

function saveDefaultStation() {
  if (!selectedStation || !activeNetwork || !isGoogleAccountConnected()) return;

  window.localStorage.setItem(defaultStationStorageKey(activeNetwork.id), selectedStation.code);
  setNotice(t("defaultStationSaved", { name: selectedStation.name }));
  renderAccountState();
  queueGooglePreferencesSave();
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
  serviceAlertShown = false;
  serviceAlert.hidden = true;

  if (refreshTimer) window.clearInterval(refreshTimer);
  refreshTimer = null;

  networkEyebrow.textContent = config.label;
  selectedLine.textContent = "";
  selectedLine.setAttribute("aria-label", t("chooseStation"));
  selectedName.textContent = t("realtimeTitle");
  stationSearch.value = "";
  stationSearch.placeholder = t("stationPlaceholder");
  stationSelect.value = "";
  locationCard.hidden = true;
  createWidgetButton.disabled = true;
  defaultStationButton.disabled = true;
  results.classList.remove("visible");
  trains.className = "trains empty";
  trains.innerHTML = `<p>${t("emptySelectStation")}</p>`;
  setNotice("");
  syncDot.classList.remove("ok", "estimated");
  lastUpdated.textContent = t("chooseStation");
  renderStationOptions();
  renderFavorites();
  renderAccountState();
  loadLineStatus();
}

function selectNetwork(networkId) {
  applyNetworkConfig(networkId);
  networkChoice.hidden = true;
  appShell.hidden = false;
  activateView("homeView");
  selectDefaultStation();
}

function showNetworkChoice() {
  appShell.hidden = true;
  networkChoice.hidden = false;
}

function loadFavoriteStations() {
  return loadFavoriteCodes(favoriteStorageKey());
}

function saveFavoriteStations() {
  window.localStorage.setItem(favoriteStorageKey(), JSON.stringify(favoriteStations));
  renderAccountState();
  queueGooglePreferencesSave();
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
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function setTheme(theme, { persist = true } = {}) {
  const nextTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = nextTheme;
  if (persist) window.localStorage.setItem("metro-theme", nextTheme);
  themeToggle.textContent = nextTheme === "dark" ? "☀" : "☾";
  const lightLabel = currentLanguage === "en" ? "Light mode" : "Modo claro";
  const darkLabel = currentLanguage === "en" ? "Dark mode" : "Modo escuro";
  themeToggle.title = nextTheme === "dark" ? lightLabel : darkLabel;
  themeToggle.setAttribute("aria-label", nextTheme === "dark"
    ? (currentLanguage === "en" ? "Enable light mode" : "Ativar modo claro")
    : (currentLanguage === "en" ? "Enable dark mode" : "Ativar modo escuro"));
  themeColor.content = nextTheme === "dark" ? "#101416" : "#f8fafb";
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

function renderSelectedLines(station) {
  selectedLine.setAttribute("aria-label", station.lines.join(" + "));
  selectedLine.innerHTML = station.lines
    .map((line) => `<span class="selected-line ${lineClass[line]}" title="${line}"></span>`)
    .join("");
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

function expandTrainItem(item) {
  const destinationCode = getField(item, ["destino", "destination", "sentido", "direcao", "direccao"]);
  const destination = destinationLabel(destinationCode);
  const apiLine = getField(item, ["linha", "line"]);
  const line = lineFromDestination(destinationCode, selectedStation, apiLine);
  const apiPredictions = [
    ["tempoChegada1", getField(item, ["tempochegada1"])],
    ["tempoChegada2", getField(item, ["tempochegada2"])],
    ["tempoChegada3", getField(item, ["tempochegada3"])],
  ].filter(([, value]) => value != null);

  if (apiPredictions.length) {
    return apiPredictions
      .map(([key, value]) => ({
        destination: String(destination),
        line: String(line),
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

function estimateArrivals(line, stationCode, destinationCode, now = new Date()) {
  const route = lineRoutes[line] || [];
  const stationIndex = route.indexOf(stationCode);
  const destinationIndex = route.indexOf(destinationCode);
  const originIndex = destinationIndex === 0 ? route.length - 1 : 0;

  if (stationIndex < 0 || destinationIndex < 0 || stationIndex === destinationIndex) return [];
  if (destinationIndex > originIndex && stationIndex > destinationIndex) return [];
  if (destinationIndex < originIndex && stationIndex < destinationIndex) return [];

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

function estimatedTrainsForMissingGroups(groups) {
  if (!selectedStation) return [];

  const existingKeys = new Set(groups.map((group) => `${group.line} ${normalizeText(group.destination)}`));

  return selectedStation.lines.flatMap((line) => {
    return (lineTerminals[line] || [])
      .filter((destinationCode) => destinationCode !== selectedStation.code)
      .flatMap((destinationCode) => {
        const destination = destinationLabel(destinationCode);
        if (existingKeys.has(`${line} ${normalizeText(destination)}`)) return [];
        return estimateArrivals(line, selectedStation.code, destinationCode);
      });
  });
}

function groupByDestination(items, { includeEstimates = true } = {}) {
  const groups = new Map();

  const liveTrains = items.flatMap(expandTrainItem);
  liveTrains.forEach((train) => {
    const key = `${train.line} ${train.destination}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(train);
  });

  if (includeEstimates) {
    estimatedTrainsForMissingGroups([...groups.values()].map((group) => ({
      line: group[0]?.line || "",
      destination: group[0]?.destination || "",
    }))).forEach((train) => {
      const key = `${train.line} ${train.destination}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(train);
    });
  }

  return [...groups.entries()].map(([, group]) => ({
    line: group[0]?.line || "",
    destination: group[0]?.destination || "Destino",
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
          .map((train, index) => `
            <div class="train-row">
              <div>
                <strong>${labels[index] || t("prediction", { number: index + 1 })}</strong>
                <div class="train-meta">
                  ${train.source === "estimated" ? t("estimatedBySchedule") : train.time ? t("realDataAt", { time: train.time }) : t("dataRealtime")}
                </div>
              </div>
              <div class="time ${waitColorClass(train)}">${formatWait(train)}</div>
            </div>
          `)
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

    lineStatus.innerHTML = lines
      .map(([line, value]) => `
        <div class="status-card${isLineOperational(value) ? "" : " disrupted"}">
          <div class="status-top">
            <span class="selected-line ${lineClass[line]}"></span>
            <span class="status-code">${line}</span>
          </div>
          <div class="status-state">
            <span class="status-led"></span>
            <strong>${formatLineStatus(value)}</strong>
          </div>
          <span class="status-note">${isLineOperational(value) ? t("statusNormal") : t("statusAttention")}</span>
        </div>
      `)
      .join("");

    if (!serviceAlertShown && disruptedLines.length) {
      showServiceAlert(disruptedLines);
    }
  } catch {
    lineStatus.innerHTML = "";
  }
}

function isLineOperational(value) {
  return String(value || "").trim().toLowerCase() === "ok";
}

function formatLineStatus(value) {
  const text = String(value || (currentLanguage === "en" ? "Unavailable" : "Indisponível")).trim();
  const normalized = normalizeText(text);

  if (normalized === "ok") return t("operational");
  if (/interromp|interrup|suspend|parad|sem circul/.test(normalized)) return t("statusInterrupted");
  if (/condicion|atras|perturb|problema/.test(normalized)) return t("statusDelayed");

  return text;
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

function widgetPageUrl() {
  const url = new URL("/widget.html", window.location.origin);
  url.searchParams.set("network", activeNetwork.id);
  url.searchParams.set("station", selectedStation.code);
  url.searchParams.set("name", selectedStation.name);
  return url.toString();
}

function openWidgetDialog() {
  if (!selectedStation || !activeNetwork) return;

  const url = widgetPageUrl();
  widgetDialogStation.textContent = t("widgetDialogStation", {
    network: activeNetwork.label,
    station: selectedStation.name,
  });
  widgetUrl.value = url;
  openWidgetLink.href = url;
  copyWidgetLink.textContent = t("copyWidgetLink");
  widgetDialog.hidden = false;
}

function closeWidgetDialog() {
  widgetDialog.hidden = true;
}

async function copyWidgetUrl() {
  if (!widgetUrl.value) return;

  try {
    await navigator.clipboard.writeText(widgetUrl.value);
    copyWidgetLink.textContent = t("widgetCopied");
    window.setTimeout(() => {
      copyWidgetLink.textContent = t("copyWidgetLink");
    }, 1800);
  } catch {
    widgetUrl.select();
  }
}

function setLocationExpanded(expanded) {
  locationToggle.setAttribute("aria-expanded", String(expanded));
  locationToggleIcon.textContent = expanded ? "-" : "+";
  locationPanel.hidden = !expanded;
}

function updateLocation(station) {
  const query = encodeURIComponent(mapQuery(station));

  locationCard.hidden = false;
  locationMap.src = `https://www.google.com/maps?q=${query}&output=embed`;
  openMapsLink.href = `https://www.google.com/maps/search/?api=1&query=${query}`;
  openMapsLink.setAttribute("aria-label", t("openStationMaps", { name: station.name }));
  setLocationExpanded(false);
}

function clearSelectedStation() {
  selectedStation = null;
  stationSearch.value = "";
  stationSelect.value = "";
  results.classList.remove("visible");
  locationCard.hidden = true;
  createWidgetButton.disabled = true;
  defaultStationButton.disabled = true;
  locationMap.removeAttribute("src");
  openMapsLink.href = "#";
  setNotice("");
  renderFavorites();
  renderAccountState();
  syncDot.classList.remove("ok", "estimated");
  resetSelectionText();

  if (refreshTimer) window.clearInterval(refreshTimer);
  refreshTimer = null;
}

function selectStation(code) {
  selectedStation = stations.find((station) => station.code === code);
  if (!selectedStation) return;

  stationSearch.value = selectedStation.name;
  stationSelect.value = selectedStation.code;
  renderFavorites();
  createWidgetButton.disabled = false;
  defaultStationButton.disabled = !isGoogleAccountConnected();
  updateLocation(selectedStation);
  loadStation();

  if (refreshTimer) window.clearInterval(refreshTimer);
  refreshTimer = window.setInterval(loadStation, 20000);
}

function activateView(viewId) {
  if (viewId === "homeView") {
    clearSelectedStation();
  }

  menuItems.forEach((item) => {
    const isActive = item.dataset.view === viewId;
    item.classList.toggle("active", isActive);
    item.toggleAttribute("aria-current", isActive);
  });

  views.forEach((view) => {
    view.classList.toggle("active", view.id === viewId);
  });
}

menuItems.forEach((item) => {
  item.addEventListener("click", () => activateView(item.dataset.view));
});

serviceAlertClose.addEventListener("click", closeServiceAlert);

serviceAlert.addEventListener("click", (event) => {
  if (event.target === serviceAlert) closeServiceAlert();
});

widgetDialogClose.addEventListener("click", closeWidgetDialog);

widgetDialog.addEventListener("click", (event) => {
  if (event.target === widgetDialog) closeWidgetDialog();
});

locationToggle.addEventListener("click", () => {
  setLocationExpanded(locationPanel.hidden);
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
themeToggle.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});
[languageToggle, languageToggleChoice].forEach((button) => {
  button.addEventListener("click", () => {
    setLanguage(currentLanguage === "en" ? "pt" : "en");
  });
});
nearestButton.addEventListener("click", useNearestStation);
createWidgetButton.addEventListener("click", openWidgetDialog);
defaultStationButton.addEventListener("click", saveDefaultStation);
copyWidgetLink.addEventListener("click", copyWidgetUrl);
favoriteToggle.addEventListener("click", toggleSelectedFavorite);
favoritesList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-station]");
  if (button) selectStation(button.dataset.station);
});
googleLogoutButton.addEventListener("click", disconnectGoogleAccount);
networkOptions.forEach((button) => {
  button.addEventListener("click", () => selectNetwork(button.dataset.network));
});
networkSwitch.addEventListener("click", showNetworkChoice);

setLanguage(preferredLanguage(), { persist: Boolean(window.localStorage.getItem("metro-language")) });
setTheme(preferredTheme(), { persist: Boolean(window.localStorage.getItem("metro-theme")) });
renderAccountState();
window.addEventListener("load", initializeGoogleSignIn);
window.setInterval(loadLineStatus, 60000);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}
