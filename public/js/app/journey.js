// Pesquisa de destinos e cálculo/apresentação de viagens.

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
  return date.toLocaleTimeString("pt-PT", {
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
        ? "Elevador — "
        : "";
      return { ...selected, label: `${prefix}${selected.label}` };
    }
    const addressResponse = await fetch(`/api/exit-address?lat=${encodeURIComponent(selected.latitude)}&lon=${encodeURIComponent(selected.longitude)}`);
    const address = await addressResponse.json();
    if (!addressResponse.ok) return null;

    const prefix = selected.elevator
      ? "Elevador"
      : selected.ref
        ? `Acesso ${selected.ref}`
        : "Saída";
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
