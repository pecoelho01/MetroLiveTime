// Normalização da API, estimativas e apresentação dos próximos comboios.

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

function canonicalDirectionDestinationCode(line, stationCode, destinationCode) {
  const route = lineRoutes[line] || [];
  const terminals = lineTerminals[line] || [];
  if (!line || !stationCode || !destinationCode || !route.length || terminals.includes(destinationCode)) {
    return destinationCode;
  }

  const side = directionSide(line, stationCode, destinationCode);
  if (!side) return destinationCode;

  const terminalCode = side === "toward-start" ? route[0] : route[route.length - 1];
  return terminals.includes(terminalCode) ? terminalCode : destinationCode;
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
  const apiLine = getField(item, ["linha", "line"]);
  const line = lineFromDestination(rawDestinationCode, station, apiLine);
  const apiPredictions = [
    ["tempoChegada1", getField(item, ["tempochegada1"]), getField(item, ["comboio", "train", "vehicle", "vehicleid"]), getField(item, ["destino1", "destination1"])],
    ["tempoChegada2", getField(item, ["tempochegada2"]), getField(item, ["comboio2", "train2", "vehicle2", "vehicleid2"]), getField(item, ["destino2", "destination2"])],
    ["tempoChegada3", getField(item, ["tempochegada3"]), getField(item, ["comboio3", "train3", "vehicle3", "vehicleid3"]), getField(item, ["destino3", "destination3"])],
  ].filter(([, value]) => value != null);

  if (apiPredictions.length) {
    return apiPredictions
      .map(([key, value, vehicleId, resolvedDestination]) => {
        const predictionDestination = resolvedDestination || rawDestinationCode;
        const destinationCode = resolveDestinationCode(predictionDestination);
        const directionDestinationCode = canonicalDirectionDestinationCode(line, station?.code, destinationCode);
        return {
          destination: String(destinationLabel(predictionDestination)),
          destinationCode: String(destinationCode),
          directionDestinationCode: String(directionDestinationCode),
          line: String(line),
          vehicleId: vehicleId == null ? "" : String(vehicleId),
          seconds: parseArrivalSeconds(value),
          minutes: null,
          time: formatApiTimestamp(getField(item, ["hora"])),
          source: "live",
          raw: { ...item, predictionKey: key },
        };
      })
      .filter((train) => train.seconds != null);
  }

  const destinationCode = resolveDestinationCode(rawDestinationCode);
  const directionDestinationCode = canonicalDirectionDestinationCode(line, station?.code, destinationCode);
  const destination = destinationLabel(rawDestinationCode);

  const entries = Object.entries(item || {});
  const predictionEntries = entries.filter(([key]) => /tempo|hora|previs|arrival|minuto/i.test(normalizeText(key)));

  if (predictionEntries.length > 1) {
    return predictionEntries.map(([key, value]) => ({
      destination: String(destination),
      destinationCode: String(destinationCode),
      directionDestinationCode: String(directionDestinationCode),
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
    directionDestinationCode: String(directionDestinationCode),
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
  const destinationCode = train.directionDestinationCode || train.destinationCode || resolveDestinationCode(train.destination);
  const side = directionSide(train.line, selectedStation?.code, destinationCode);

  return side ? `${train.line} ${side}` : `${train.line} ${normalizeText(train.destination)}`;
}

function liveMapTrainIdForPrediction(train, station = selectedStation) {
  const line = normalizeLine(train.line);
  const destinationCode = resolveDestinationCode(train.directionDestinationCode || train.destinationCode || train.destination);
  const side = directionSide(line, station?.code, destinationCode);
  const vehicleId = String(train.vehicleId || "").trim();

  if (!line || !side || !destinationCode || !vehicleId) return "";
  return `${line}|${side}|${destinationCode}|${vehicleId}`;
}

function followTrain(trainId, stationCode = selectedStation?.code || "") {
  if (!trainId || activeNetwork?.id !== "lisbon") return;
  window.location.assign(mapPathForTrain(trainId, activeNetwork.id, stationCode));
}

function destinationListLabel(group) {
  const sortedTrains = [...group]
    .sort((a, b) => (a.seconds ?? a.minutes ?? 99999) - (b.seconds ?? b.minutes ?? 99999));
  const destinations = [...new Set(sortedTrains.map((train) => train.destination).filter(Boolean))];

  return destinations.join(" / ") || t("destination");
}

function hasMixedTrainDestinations(trains) {
  return new Set(trains.map((train) => normalizeText(train.destination)).filter(Boolean)).size > 1;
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
    .flatMap((item) => expandTrainItem(item))
    .filter((train) => isReachableDirection(
      train.line,
      selectedStation?.code,
      train.directionDestinationCode || train.destinationCode,
    ));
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
    if (minutes === 0) return `${seconds} s`;
    return `${minutes} m ${seconds.toString().padStart(2, "0")} s`;
  }
  if (train.minutes === 0) return t("now");
  if (train.minutes != null) return `${train.minutes} m`;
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
  const labels = [t("next"), t("following"), t("third")];
  trains.innerHTML = groups
    .map((group) => {
      const showDestinationPerTrain = hasMixedTrainDestinations(group.trains);

      return `
      <article class="direction ${group.source === "estimated" ? "estimated" : "live"} line-${lineClass[group.line] || "default"}">
        <div class="direction-header">
          <strong class="direction-title" aria-label="${group.line} ${t("direction")} ${group.destination}">
            <span>${t("direction")} - ${group.destination}</span>
          </strong>
          <span class="source-badge ${group.source === "estimated" ? "estimated" : "live"}">
            ${group.source === "estimated" ? t("estimated") : t("liveTime")}
          </span>
        </div>
        ${group.trains
          .map((train, index) => {
            const followId = train.source === "live" ? liveMapTrainIdForPrediction(train) : "";
            const trainLabel = labels[index] || t("prediction", { number: index + 1 });
            const destinationSuffix = showDestinationPerTrain ? ` - ${train.destination}` : "";

            return `
              <div class="train-row">
                <div>
                  <strong>${trainLabel}${destinationSuffix}</strong>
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
    `;
    })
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
    ? t("updatedAt", { time: new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }) })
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
