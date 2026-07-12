// Estado da rede, alertas e detalhes da estação selecionada.

async function loadLineStatus() {
  if (!activeNetwork) return;

  if (lineInterruptionSummary) {
    lineInterruptionSummary.hidden = activeNetwork.id !== "lisbon";
    if (activeNetwork.id === "lisbon") loadInterruptionSummary();
  }

  if (activeNetwork.dataMode === "estimated") {
    if (!lineStatus) return;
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
          <span class="status-note">dados GTFS locais</span>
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

    if (lineStatus) renderLineStatusCards(lines, lineStatus);
    if (isLisbonFullServiceOutage(lines)) {
      if (outageLineStatus) showFullServiceOutage(lines);
      else if (!serviceAlertShown) showServiceAlert(lines);
      return;
    }

    clearFullServiceOutage();

    if (!serviceAlertShown && disruptedLines.length) {
      showServiceAlert(disruptedLines);
    }
  } catch {
    if (lineStatus) lineStatus.innerHTML = "";
  }
}

function renderLineStatusCards(lines, target) {
  if (!target) return;
  target.innerHTML = lines
    .map(([line, value]) => {
      const reason = formatLineReason(value);

      const metrics = interruptionSummary?.lines?.[line] || { last24Hours: 0, last7Days: 0, last30Days: 0 };
      const disrupted = !isLineOperational(value);

      return `
        <article class="status-card ${lineClass[line] || ""}${disrupted ? " disrupted" : ""}">
          <button class="status-card__toggle" type="button" aria-expanded="true" aria-label="Ocultar histórico da Linha ${escapeHtml(line)}">
          <div class="status-top">
            <span class="selected-line ${lineClass[line]}"></span>
            <span class="status-code">Linha ${escapeHtml(line)}</span>
            <span class="status-chevron" aria-hidden="true"></span>
          </div>
          <div class="status-state">
            <span class="status-led"></span>
            <strong>${escapeHtml(formatLineStatus(value))}</strong>
          </div>
          ${reason ? `<p class="status-detail">${escapeHtml(reason)}</p>` : ""}
          </button>
          <div class="status-history">
            ${renderInterruptionMetric("24 h", metrics.last24Hours)}
            ${renderInterruptionMetric("7 dias", metrics.last7Days)}
            ${renderInterruptionMetric("30 dias", metrics.last30Days)}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderInterruptionMetric(label, value) {
  return `<div><span>${label}</span><strong>${Number.isFinite(value) ? value : "--"}</strong></div>`;
}

async function loadInterruptionSummary({ force = false } = {}) {
  if (!lineInterruptionSummary || activeNetwork?.id !== "lisbon" || interruptionSummaryLoading) return;
  if (!force && interruptionSummaryFetchedAt && Date.now() - interruptionSummaryFetchedAt < INTERRUPTION_SUMMARY_CACHE_MS) {
    renderLineInterruptionSummary();
    return;
  }

  interruptionSummaryLoading = true;
  interruptionSummaryError = false;
  renderLineInterruptionSummary();

  try {
    const response = await fetch("/api/interruptions");
    const data = await response.json();
    if (!response.ok) throw data;
    interruptionSummary = {
      last24Hours: Number(data.last24Hours),
      last7Days: Number(data.last7Days),
      last30Days: Number(data.last30Days),
      lines: data.lines || {},
      updatedAt: data.updatedAt || null,
    };
    interruptionSummaryFetchedAt = Date.now();
  } catch {
    interruptionSummaryError = true;
  } finally {
    interruptionSummaryLoading = false;
    renderLineInterruptionSummary();
    if (lineStatus) loadLineStatus();
  }
}

function renderLineInterruptionSummary() {
  if (!lineInterruptionSummary) return;
  if (interruptionSummaryError) {
    lineInterruptionSummary.classList.add("is-unavailable");
    lineInterruptionSummary.lastElementChild.textContent = "Histórico de interrupções indisponível";
    return;
  }

  lineInterruptionSummary.classList.remove("is-unavailable");
  if (!interruptionSummary) {
    lineInterruptionSummary.lastElementChild.textContent = "A carregar interrupções recentes";
    return;
  }

  const count = interruptionSummary.last24Hours;
  lineInterruptionSummary.lastElementChild.innerHTML = `<strong>${count}</strong> ${count === 1 ? "interrupção" : "interrupções"} nas últimas 24 h`;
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
  const text = String(value || "Indisponível").trim();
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
  if (!appShell || !outageLineStatus || !outageUpdated) return;
  serviceAlert.hidden = true;
  serviceAlertShown = true;
  clearSelectedStation();
  renderLineStatusCards(lines, outageLineStatus);
  outageUpdated.textContent = t("updatedAt", {
    time: new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }),
  });
  appShell.classList.add("outage-mode");
  activateView("outageView", { updateHistory: false });
}

function clearFullServiceOutage() {
  if (!appShell) return;
  const wasOutageView = appShell.classList.contains("outage-mode")
    && document.querySelector("#outageView")?.classList.contains("active");

  appShell.classList.remove("outage-mode");

  if (wasOutageView && !appShell.hidden) {
    activateView("homeView", { updateHistory: false });
  }
}

function showServiceAlert(lines) {
  if (!serviceAlert || !serviceAlertBody) return;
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
  if (serviceAlert) serviceAlert.hidden = true;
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
                <img src="/assets/elevator.svg" alt="" />
              </span>
              ${escapeHtml(`Elevador ${item.number}`)}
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
  if (!stationSearch || !stationSelect || !results) {
    if (refreshTimer) window.clearInterval(refreshTimer);
    refreshTimer = null;
    updateDocumentTitle();
    return;
  }
  stationSearch.value = "";
  stationSelect.value = "";
  results.classList.remove("visible");
  timesCard.hidden = true;
  locationCard.hidden = true;
  accessibilityCard.hidden = true;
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
  if (!stationSearch || !stationSelect) return;
  selectedStation = stations.find((station) => station.code === code);
  if (!selectedStation) return;

  stationSearch.value = selectedStation.name;
  stationSelect.value = selectedStation.code;
  renderFavorites();
  if (typeof renderNetworkMap === "function") renderNetworkMap();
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
  const targetView = document.querySelector(`#${viewId}`);
  if (!targetView) {
    if (activeNetwork) window.location.assign(pathForRoute({ viewId }));
    return;
  }

  if ((clearStation || viewId !== "homeView") && stationSearch) {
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

  if (typeof syncLiveMapPolling === "function") syncLiveMapPolling();
  updateDocumentTitle();
  if (updateHistory && activeNetwork) pushUrl(pathForRoute({ viewId }));
}
