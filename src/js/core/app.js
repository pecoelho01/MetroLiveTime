// Navegação, preferências, favoritos, tema e seleção de estações.

function t(key, params = {}) {
  const value = copy[key] ?? key;
  return typeof value === "function" ? value(params) : value;
}

function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function activeViewId() {
  return document.querySelector(".view.active")?.id || currentPageId;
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
  const activePage = document.querySelector(".view.active")?.id || currentPageId;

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
  document.title = activeNetwork ? `${labels[activePage] || "MetroLiveTime"} - ${networkLabel}` : "MetroLiveTime";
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

function updateNetworkSpecificCopy() {
  if (!journeyLocationLimit) return;
  journeyLocationLimit.textContent = t(
    activeNetwork?.id === "porto" ? "journeyLocationLimitPorto" : "journeyLocationLimitLisbon",
  );
}

function resetSelectionText() {
  if (!selectedLine || !selectedName || !trains || !lastUpdated) return;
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

function loadFavoriteCodes(key, availableStations = stations) {
  try {
    const stored = JSON.parse(window.localStorage.getItem(key) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((code) => availableStations.some((station) => station.code === code));
  } catch {
    return [];
  }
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
  favoriteStations = favoritesCard ? loadFavoriteStations() : [];
  selectedStation = null;
  currentJourney = null;
  serviceAlertShown = false;
  if (serviceAlert) serviceAlert.hidden = true;
  appShell?.classList.remove("outage-mode");
  applyAutomaticTheme();
  updateMenuLinks();

  if (refreshTimer) window.clearInterval(refreshTimer);
  refreshTimer = null;
  if (journeyRefreshTimer) window.clearInterval(journeyRefreshTimer);
  journeyRefreshTimer = null;
  if (typeof stopLiveMapPolling === "function") stopLiveMapPolling({ clearState: true });

  if (networkEyebrow) networkEyebrow.textContent = config.label;
  updateNetworkSpecificCopy();

  if (stationSearch) {
    stationSearch.value = "";
    stationSearch.placeholder = t("stationPlaceholder");
    stationSelect.value = "";
    locationCard.hidden = true;
    timesCard.hidden = true;
    accessibilityCard.hidden = true;
    results.classList.remove("visible");
    trains.className = "trains empty";
    trains.innerHTML = `<p>${t("emptySelectStation")}</p>`;
    setNotice("");
    syncDot.classList.remove("ok", "estimated");
    resetSelectionText();
    renderStationOptions();
    renderFavorites();
  }

  if (journeyOrigin) {
    journeyOrigin.value = "";
    journeyDestination.value = "";
    cancelJourneyDestinationSuggestions();
    journeyDestinationSelection = null;
    journeyError.hidden = true;
    journeyResults.hidden = true;
    renderJourneyStationOptions();
  }

  if (networkMap && typeof renderNetworkMap === "function") renderNetworkMap();
  updateDocumentTitle();
  return typeof loadLineStatus === "function" ? loadLineStatus() : Promise.resolve();
}

function showNetworkChoice() {
  window.location.assign("/");
}

async function applyRoute(route = parseRoute()) {
  isApplyingRoute = true;

  try {
    if (route.type === "choice") {
      window.location.replace("/");
      return;
    }

    const lineStatusLoad = applyNetworkConfig(route.networkId);
    await lineStatusLoad;

    if (appShell?.classList.contains("outage-mode")) return;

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
  if (!favoritesCard || !favoriteToggle || !favoritesList) return;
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
      const lineSegments = station.lines
        .map((line) => `<span class="favorite-line-segment ${lineClass[line] || ""}" title="${escapeHtml(line)}"></span>`)
        .join("");
      return `
        <button class="favorite-item${isActive ? " active" : ""}" type="button" data-station="${station.code}">
          <span class="favorite-item__name">${escapeHtml(station.name)}</span>
          <span class="favorite-line-strip" aria-label="${escapeHtml(station.lines.join(" + "))}">${lineSegments}</span>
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

let themeTransitionTimeout;
let themeApplyTimeout;

function shouldReduceMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}

function animateThemeTransition(nextTheme, onPeak) {
  if (shouldReduceMotion()) {
    onPeak();
    return;
  }

  const root = document.documentElement;
  window.clearTimeout(themeTransitionTimeout);
  window.clearTimeout(themeApplyTimeout);
  root.classList.remove("theme-transitioning", "theme-transition-to-dark", "theme-transition-to-light");
  void root.offsetWidth;
  root.classList.add("theme-transitioning", `theme-transition-to-${nextTheme}`);
  themeApplyTimeout = window.setTimeout(onPeak, 900);
  themeTransitionTimeout = window.setTimeout(() => {
    root.classList.remove("theme-transitioning", "theme-transition-to-dark", "theme-transition-to-light");
  }, 1500);
}

function applyTheme(nextTheme, persist) {
  if (document.activeElement?.matches?.("#stationSearch, #stationSelect")) {
    document.activeElement.blur();
  }
  document.documentElement.dataset.theme = nextTheme;
  document.documentElement.style.colorScheme = nextTheme;
  [stationSearch, stationSelect].forEach((control) => {
    if (control) control.style.colorScheme = nextTheme;
  });
  if (persist) window.localStorage.setItem("metro-theme", nextTheme);
  const lightLabel = "Modo claro";
  const darkLabel = "Modo escuro";
  [themeToggle, themeToggleOutage].forEach((button) => {
    if (!button) return;
    button.textContent = nextTheme === "dark" ? "☀" : "☾";
    button.title = nextTheme === "dark" ? lightLabel : darkLabel;
    button.setAttribute("aria-label", nextTheme === "dark" ? "Ativar modo claro" : "Ativar modo escuro");
  });
  themeColor.content = nextTheme === "dark" ? "#000000" : "#f5f7f8";
}

function setTheme(theme, { persist = true, animate = false } = {}) {
  const nextTheme = theme === "dark" ? "dark" : "light";
  const currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  if (animate && nextTheme !== currentTheme) {
    animateThemeTransition(nextTheme, () => applyTheme(nextTheme, persist));
    return;
  }

  applyTheme(nextTheme, persist);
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
    return `${value.replace(".", ",")} km`;
  }
  return `${Math.round(meters)} m`;
}

function setNearestButtonState(label, disabled = false) {
  if (!nearestButton) return;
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
  if (!stationOptions || !stationSelect) return;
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
    .map((line) => `<span class="selected-line-chip ${lineClass[line] || ""}" title="${line}">${escapeHtml(line)}</span>`)
    .join("");
}
