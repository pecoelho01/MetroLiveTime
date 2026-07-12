// Ligações entre a interface e as ações da página atual.

function on(element, eventName, listener) {
  element?.addEventListener(eventName, listener);
}

on(journeyForm, "submit", (event) => {
  event.preventDefault();
  cancelJourneyDestinationSuggestions();
  planJourney();
});

[journeyOrigin, journeyDestination].filter(Boolean).forEach((field) => {
  field.addEventListener("input", () => {
    journeyResults.hidden = true;
    journeyError.hidden = true;
    currentJourney = null;
    if (journeyRefreshTimer) window.clearInterval(journeyRefreshTimer);
    journeyRefreshTimer = null;
  });
});

on(
  journeyDestination,
  "input",
  typeof scheduleJourneyDestinationSearch === "function" ? scheduleJourneyDestinationSearch : null,
);
on(journeyDestination, "keydown", (event) => {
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
on(journeyDestination, "focus", () => {
  if (journeyDestinationSuggestions.length) {
    journeyDestinationOptions.hidden = false;
    journeyDestination.setAttribute("aria-expanded", "true");
  }
});
on(journeyDestination, "blur", () => {
  window.setTimeout(cancelJourneyDestinationSuggestions, 120);
});
on(journeyDestinationOptions, "mousedown", (event) => event.preventDefault());
on(journeyDestinationOptions, "click", (event) => {
  const option = event.target.closest("[data-destination-index]");
  if (option) selectJourneyDestinationSuggestion(Number(option.dataset.destinationIndex));
});

on(networkMap, "click", (event) => {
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
    if (typeof renderNetworkMap === "function") renderNetworkMap();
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
  const station = stations.find((item) => item.code === stationElement?.dataset.mapStation);
  if (station) window.location.assign(pathForRoute({ station }));
});

on(networkMap, "keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;

  const trainElement = event.target.closest("[data-map-train]");
  if (trainElement) {
    event.preventDefault();
    selectLiveMapTrain(trainElement.dataset.mapTrain);
    return;
  }

  const stationElement = event.target.closest("[data-map-station]");
  const station = stations.find((item) => item.code === stationElement?.dataset.mapStation);
  if (station) {
    event.preventDefault();
    window.location.assign(pathForRoute({ station }));
  }
});

on(trains, "click", (event) => {
  const followButton = event.target.closest("[data-follow-train]");
  if (followButton) followTrain(followButton.dataset.followTrain, followButton.dataset.followStation);
});
on(serviceAlertClose, "click", closeServiceAlert);
on(serviceAlert, "click", (event) => {
  if (event.target === serviceAlert) closeServiceAlert();
});
on(lineStatus, "click", (event) => {
  const toggle = event.target.closest(".status-card__toggle");
  if (!toggle) return;
  const history = toggle.nextElementSibling;
  const expanded = toggle.getAttribute("aria-expanded") !== "true";
  toggle.setAttribute("aria-expanded", String(expanded));
  toggle.setAttribute("aria-label", `${expanded ? "Ocultar" : "Mostrar"} histórico da ${toggle.querySelector(".status-code")?.textContent || "linha"}`);
  history.hidden = !expanded;
});
on(timesToggle, "click", () => setActiveStationDetail("times"));
on(locationToggle, "click", () => setActiveStationDetail("location"));
on(accessibilityToggle, "click", () => {
  setActiveStationDetail("accessibility");
  if (!accessibilityPanel.hidden && selectedStation && activeNetwork.id === "lisbon") {
    loadElevatorOperationality(selectedStation);
  }
});

on(stationSearch, "change", () => {
  const station = findStation(stationSearch.value);
  if (station) selectStation(station.code);
});
on(stationSelect, "change", () => {
  if (stationSelect.value) selectStation(stationSelect.value);
});
on(stationSearch, "keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  const station = findStation(stationSearch.value);
  if (station) selectStation(station.code);
});

on(reloadButton, "click", typeof loadStation === "function" ? loadStation : null);
[themeToggle, themeToggleOutage].filter(Boolean).forEach((button) => {
  button.addEventListener("click", () => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
});
on(nearestButton, "click", useNearestStation);
on(favoriteToggle, "click", toggleSelectedFavorite);
on(favoritesList, "click", (event) => {
  const button = event.target.closest("[data-station]");
  if (button) selectStation(button.dataset.station);
});
[networkSwitch, networkSwitchOutage].filter(Boolean).forEach((button) => {
  button.addEventListener("click", showNetworkChoice);
});

window.addEventListener("popstate", () => applyRoute());
let resizeFrame = null;
window.addEventListener("resize", () => {
  if (resizeFrame) return;
  resizeFrame = window.requestAnimationFrame(() => {
    resizeFrame = null;
    if (activeViewId() === "mapView" && typeof applyLiveMapZoom === "function") {
      applyLiveMapZoom({ preserveCenter: true });
    }
  });
});

document.addEventListener("visibilitychange", () => {
  if (typeof syncLiveMapPolling === "function") syncLiveMapPolling();
  if (document.hidden) return;
  loadLineStatus();
  if (selectedStation && typeof loadStation === "function") loadStation();
  if (currentJourney && typeof refreshJourneyLiveTimes === "function") refreshJourneyLiveTimes();
});

setTheme(preferredTheme(), { persist: Boolean(window.localStorage.getItem("metro-theme")) });
applyRoute();
window.setInterval(() => {
  if (document.hidden) return;
  loadLineStatus();
  if (activeViewId() === "linesView" && typeof loadInterruptionSummary === "function") {
    loadInterruptionSummary({ force: true });
  }
}, 60000);
window.setInterval(applyAutomaticTheme, AUTOMATIC_THEME_REFRESH_MS);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    if ("requestIdleCallback" in window) window.requestIdleCallback(register, { timeout: 2000 });
    else window.setTimeout(register, 500);
  }, { once: true });
}
