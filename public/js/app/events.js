// Ligações entre a interface e as ações da aplicação.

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
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", { animate: true });
  });
});
nearestButton.addEventListener("click", useNearestStation);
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

setTheme(preferredTheme(), { persist: Boolean(window.localStorage.getItem("metro-theme")) });
applyRoute();
window.setInterval(() => {
  loadLineStatus();
  if (activeViewId() === "mapView") loadInterruptionSummary({ force: true });
}, 60000);
window.setInterval(applyAutomaticTheme, AUTOMATIC_THEME_REFRESH_MS);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}
