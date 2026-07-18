// Desenho e atualização do mapa da rede e dos comboios em circulação.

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
        <a href="${escapeHtml(pathForRoute({ station }))}" data-map-station="${escapeHtml(code)}" aria-label="${escapeHtml(t("networkMapStationAria", { name: station.name }))}">
          <g class="${classes}" data-map-station="${escapeHtml(code)}">
            <title>${escapeHtml(station.name)}</title>
            <g class="metro-map-station__icon" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
              <path class="metro-map-station__roof" d="M-9 -2 L0 -9 L9 -2 Z"></path>
              <rect class="metro-map-station__building" x="-7.5" y="-2" width="15" height="12" rx="2"></rect>
              <rect class="metro-map-station__door" x="-2.1" y="3" width="4.2" height="7" rx="1"></rect>
            </g>
            <text class="metro-map-station__label" x="${(x + 14).toFixed(1)}" y="${(y - 12).toFixed(1)}">${escapeHtml(station.name)}</text>
            <circle class="map-hitbox" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18"></circle>
          </g>
        </a>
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
    renderMapDashboard();
    return;
  }

  const positionedStations = Object.entries(stationCoordinates)
    .filter(([code]) => stations.some((station) => station.code === code));

  if (!positionedStations.length) {
    liveMapState.projection = null;
    networkMap.innerHTML = `<div class="map-empty">${t("networkMapEmpty")}</div>`;
    renderMapDashboard();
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
  if (scroller) {
    scroller.scrollLeft = 0;
    attachLiveMapGestures(scroller);
  }
  applyLiveMapZoom();
  renderLiveTrainLayer();
  renderMapDashboard();
  syncLiveMapPolling();
}

function applyLiveMapZoom({ preserveCenter = false, anchor = null } = {}) {
  const scroller = networkMap?.querySelector(".network-map__scroller");
  const svg = networkMap?.querySelector(".network-map__svg");
  if (!scroller || !svg || !liveMapState.projection) return;

  const previousWidth = svg.getBoundingClientRect().width || liveMapState.projection.width;
  const previousHeight = svg.getBoundingClientRect().height || liveMapState.projection.height;
  const viewportX = anchor?.viewportX ?? scroller.clientWidth / 2;
  const viewportY = anchor?.viewportY ?? scroller.clientHeight / 2;
  const contentX = scroller.scrollLeft + viewportX;
  const contentY = scroller.scrollTop + viewportY;
  const relativeX = anchor?.relativeX ?? (previousWidth ? contentX / previousWidth : 0.5);
  const relativeY = anchor?.relativeY ?? (previousHeight ? contentY / previousHeight : 0.5);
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

  if (preserveCenter || anchor) {
    scroller.scrollLeft = Math.max(0, relativeX * renderedWidth - viewportX);
    scroller.scrollTop = Math.max(0, relativeY * renderedHeight - viewportY);
  }

  networkMap.querySelectorAll("[data-map-zoom]").forEach((button) => {
    const direction = button.dataset.mapZoom;
    button.disabled = direction === "in"
      ? zoom >= LIVE_MAP_MAX_ZOOM
      : zoom <= LIVE_MAP_MIN_ZOOM;
  });
}

function setLiveMapZoom(nextZoom, { anchor = null } = {}) {
  liveMapState.zoom = clamp(nextZoom, LIVE_MAP_MIN_ZOOM, LIVE_MAP_MAX_ZOOM);
  applyLiveMapZoom({ preserveCenter: !anchor, anchor });
}

function liveMapZoomAnchor(scroller, clientX, clientY) {
  const svg = scroller.querySelector(".network-map__svg");
  const scrollerBounds = scroller.getBoundingClientRect();
  const svgBounds = svg?.getBoundingClientRect();
  const viewportX = clamp(clientX - scrollerBounds.left, 0, scroller.clientWidth);
  const viewportY = clamp(clientY - scrollerBounds.top, 0, scroller.clientHeight);
  const renderedWidth = svgBounds?.width || liveMapState.projection?.width || 1;
  const renderedHeight = svgBounds?.height || liveMapState.projection?.height || 1;

  return {
    relativeX: (scroller.scrollLeft + viewportX) / renderedWidth,
    relativeY: (scroller.scrollTop + viewportY) / renderedHeight,
    viewportX,
    viewportY,
  };
}

function attachLiveMapGestures(scroller) {
  const pointers = new Map();
  let panStart = null;
  let pinchStart = null;
  let gestureMoved = false;
  let suppressClickUntil = 0;

  const pointerCoordinates = (event) => ({ x: event.clientX, y: event.clientY });
  const pointerDistance = ([first, second]) => Math.hypot(second.x - first.x, second.y - first.y);
  const pointerMidpoint = ([first, second]) => ({
    x: (first.x + second.x) / 2,
    y: (first.y + second.y) / 2,
  });

  function beginPan() {
    const pointer = pointers.values().next().value;
    panStart = pointer ? {
      x: pointer.x,
      y: pointer.y,
      scrollLeft: scroller.scrollLeft,
      scrollTop: scroller.scrollTop,
    } : null;
    pinchStart = null;
  }

  function beginPinch() {
    const activePointers = [...pointers.values()].slice(0, 2);
    if (activePointers.length < 2) return;
    const midpoint = pointerMidpoint(activePointers);
    pinchStart = {
      anchor: liveMapZoomAnchor(scroller, midpoint.x, midpoint.y),
      distance: Math.max(pointerDistance(activePointers), 1),
      midpoint,
      zoom: liveMapState.zoom,
    };
    panStart = null;
  }

  scroller.addEventListener("wheel", (event) => {
    event.preventDefault();
    const deltaMultiplier = event.deltaMode === 1
      ? 16
      : event.deltaMode === 2 ? scroller.clientHeight : 1;
    const delta = clamp(event.deltaY * deltaMultiplier, -160, 160);
    const zoomFactor = Math.exp(-delta * 0.0025);
    const anchor = liveMapZoomAnchor(scroller, event.clientX, event.clientY);
    setLiveMapZoom(liveMapState.zoom * zoomFactor, { anchor });
  }, { passive: false });

  scroller.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointers.set(event.pointerId, pointerCoordinates(event));
    scroller.setPointerCapture?.(event.pointerId);
    gestureMoved = false;
    scroller.classList.add("is-panning");
    if (pointers.size >= 2) beginPinch();
    else beginPan();
  });

  scroller.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, pointerCoordinates(event));

    if (pointers.size >= 2) {
      event.preventDefault();
      const activePointers = [...pointers.values()].slice(0, 2);
      if (!pinchStart) beginPinch();
      if (!pinchStart) return;
      const midpoint = pointerMidpoint(activePointers);
      const distance = Math.max(pointerDistance(activePointers), 1);
      const anchor = {
        ...pinchStart.anchor,
        viewportX: pinchStart.anchor.viewportX + midpoint.x - pinchStart.midpoint.x,
        viewportY: pinchStart.anchor.viewportY + midpoint.y - pinchStart.midpoint.y,
      };
      if (Math.abs(distance - pinchStart.distance) > 3
        || Math.hypot(midpoint.x - pinchStart.midpoint.x, midpoint.y - pinchStart.midpoint.y) > 3) {
        gestureMoved = true;
      }
      setLiveMapZoom(pinchStart.zoom * (distance / pinchStart.distance), { anchor });
      return;
    }

    const pointer = pointers.values().next().value;
    if (!pointer || !panStart) return;
    const deltaX = pointer.x - panStart.x;
    const deltaY = pointer.y - panStart.y;
    if (!gestureMoved && Math.hypot(deltaX, deltaY) <= 4) return;
    event.preventDefault();
    gestureMoved = true;
    scroller.scrollLeft = panStart.scrollLeft - deltaX;
    scroller.scrollTop = panStart.scrollTop - deltaY;
  });

  function finishPointer(event) {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (gestureMoved) suppressClickUntil = Date.now() + 500;
    if (pointers.size >= 2) beginPinch();
    else if (pointers.size === 1) beginPan();
    else {
      panStart = null;
      pinchStart = null;
      gestureMoved = false;
      scroller.classList.remove("is-panning");
    }
  }

  scroller.addEventListener("pointerup", finishPointer);
  scroller.addEventListener("pointercancel", finishPointer);
  scroller.addEventListener("click", (event) => {
    if (Date.now() > suppressClickUntil) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickUntil = 0;
  }, true);
}

function shouldRunLiveMap() {
  return !document.hidden && activeNetwork?.id === "lisbon" && activeViewId() === "mapView";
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
        const destinationCode = resolveDestinationCode(train.directionDestinationCode || train.destinationCode || train.destination);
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
    renderMapDashboard();
  } catch {
    if (requestId !== liveMapRequestId) return;
    liveMapState.error = true;
    liveMapState.trains = [];
    liveMapState.selectedTrainId = "";
    renderMapDashboard();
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

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function easterDate(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function isPortuguesePublicHoliday(date) {
  const year = date.getFullYear();
  const fixed = new Set([`${year}-01-01`, `${year}-04-25`, `${year}-05-01`, `${year}-06-10`, `${year}-08-15`, `${year}-10-05`, `${year}-11-01`, `${year}-12-01`, `${year}-12-08`, `${year}-12-25`]);
  const easter = easterDate(year);
  fixed.add(dateKey(addDays(easter, -2)));
  fixed.add(dateKey(easter));
  fixed.add(dateKey(addDays(easter, 60)));
  return fixed.has(dateKey(date));
}

function currentFrequencyDayType(date = new Date()) {
  const day = date.getDay();
  return day === 0 || day === 6 || isPortuguesePublicHoliday(date) ? "holiday" : "weekday";
}

function frequencyMinute(value) {
  const [hour, minute] = String(value).split(":").map(Number);
  const total = hour * 60 + minute;
  return total < SERVICE_START_MINUTES ? total + 24 * 60 : total;
}

function currentServiceMinute(date = new Date()) {
  const total = date.getHours() * 60 + date.getMinutes();
  return total < SERVICE_START_MINUTES ? total + 24 * 60 : total;
}

function frequencyServiceDate(date = new Date()) {
  const serviceDate = new Date(date);
  if (date.getHours() * 60 + date.getMinutes() < SERVICE_START_MINUTES) serviceDate.setDate(serviceDate.getDate() - 1);
  return serviceDate;
}

function currentLineFrequency(line, date = new Date()) {
  const dayType = currentFrequencyDayType(frequencyServiceDate(date));
  const serviceMinute = currentServiceMinute(date);
  const slot = (lisbonLineFrequencies[line]?.[dayType] || []).find(([start, end]) => serviceMinute >= frequencyMinute(start) && serviceMinute < frequencyMinute(end));
  return slot ? { period: `${slot[0]}-${slot[1]}`, value: slot[2] } : { period: "Fora de horario", value: "Fechado" };
}

function liveMapActiveTrainCount() {
  if (!liveMapState.projection) return liveMapState.trains.length;
  const nowSeconds = Date.now() / 1000;
  return liveMapState.trains.filter((train) => liveTrainPosition(train, nowSeconds)).length;
}

function renderMapFrequencies() {
  if (!mapLineFrequencies) return;
  if (activeNetwork?.id !== "lisbon") {
    const unavailableMarkup = `<span class="map-frequency-placeholder">Frequencias indisponiveis para esta rede</span>`;
    if (mapLineFrequencies.innerHTML !== unavailableMarkup) mapLineFrequencies.innerHTML = unavailableMarkup;
    return;
  }
  const now = new Date();
  const renderKey = `${dateKey(now)}-${now.getHours()}-${now.getMinutes()}`;
  if (mapLineFrequencies.dataset.renderKey === renderKey) return;
  mapLineFrequencies.dataset.renderKey = renderKey;
  mapLineFrequencies.innerHTML = ["Azul", "Amarela", "Verde", "Vermelha"].map((line) => {
    const frequency = currentLineFrequency(line, now);
    return `<div class="map-frequency-pill"><span class="selected-line ${lineClass[line] || ""}"></span><span class="map-frequency-pill__line">${escapeHtml(line)}</span><strong>${escapeHtml(frequency.value)}</strong><small>${escapeHtml(frequency.period)}</small></div>`;
  }).join("");
}

function renderMapDashboard() {
  if (!mapActiveTrains || !activeNetwork) return;
  if (activeNetwork.id !== "lisbon") {
    mapActiveTrains.textContent = "--";
    mapActiveTrainsMeta.textContent = "Tempo real indisponivel";
    renderMapFrequencies();
    return;
  }
  mapActiveTrains.textContent = liveMapState.loading && !liveMapState.updatedAt ? "--" : String(liveMapActiveTrainCount());
  mapActiveTrainsMeta.textContent = liveMapState.error ? "Tempo real indisponivel" : liveMapState.updatedAt ? t("networkMapUpdated", { seconds: liveMapUpdatedSeconds() }) : "A ligar ao tempo real";
  renderMapFrequencies();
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

  const existingElements = new Map(
    [...layer.children].map((element) => [element.dataset.mapTrain, element]),
  );
  const visibleIds = new Set();

  visibleTrains.forEach(({ train, position }) => {
    const selected = liveMapState.selectedTrainId === train.id;
    const classes = [
      "metro-map-train",
      lineClass[train.line] || "",
      selected ? "selected" : "",
      position.stopped ? "stopped" : "",
    ].filter(Boolean).join(" ");
    let element = existingElements.get(train.id);

    if (!element) {
      element = document.createElementNS("http://www.w3.org/2000/svg", "g");
      element.dataset.mapTrain = train.id;
      element.setAttribute("role", "button");
      element.setAttribute("tabindex", "0");
      element.setAttribute("aria-label", t("networkTrainAria", { line: train.line, direction: train.direction }));
      element.innerHTML = `
        <title>${escapeHtml(`${train.line} - ${train.direction}`)}</title>
        <rect class="metro-map-train__shadow" x="-18" y="-11" width="36" height="22" rx="8"></rect>
        <rect class="metro-map-train__body" x="-16" y="-9" width="32" height="18" rx="6"></rect>
        <rect class="metro-map-train__window" x="-9" y="-5" width="6" height="5" rx="1.5"></rect>
        <rect class="metro-map-train__window" x="1" y="-5" width="6" height="5" rx="1.5"></rect>
        <circle class="metro-map-train__light" cx="11" cy="4" r="2"></circle>
      `;
      layer.append(element);
    }

    visibleIds.add(train.id);
    if (element.getAttribute("class") !== classes) element.setAttribute("class", classes);
    element.setAttribute(
      "transform",
      `translate(${position.x.toFixed(1)} ${position.y.toFixed(1)}) rotate(${position.angle.toFixed(1)})`,
    );
  });

  existingElements.forEach((element, trainId) => {
    if (!visibleIds.has(trainId)) element.remove();
  });

  updateLiveMapStatus();
  renderMapDashboard();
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
