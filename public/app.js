const stations = [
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

const lineClass = {
  Amarela: "yellow",
  Azul: "blue",
  Verde: "green",
  Vermelha: "red",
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

const lineRoutes = {
  Azul: ["RB", "AS", "AF", "PO", "CA", "CM", "LA", "JZ", "PE", "SS", "MP", "PA", "AV", "RE", "BC", "TP", "SP"],
  Amarela: ["OD", "SR", "AX", "LU", "QC", "CG", "CU", "EC", "CP", "SA", "PI", "MP", "RA"],
  Verde: ["TE", "CG", "AL", "RM", "AE", "AM", "AR", "AN", "IN", "MM", "RO", "BC", "CS"],
  Vermelha: ["AP", "EN", "MO", "OR", "CR", "OS", "CH", "OL", "BV", "AM", "SA", "SS"],
};

const lineTerminals = {
  Azul: ["RB", "SP"],
  Amarela: ["OD", "RA"],
  Verde: ["TE", "CS"],
  Vermelha: ["AP", "SS"],
};

const lineHeadwayMinutes = {
  Azul: 7,
  Amarela: 7,
  Verde: 9,
  Vermelha: 10,
};

const stationNamesByCode = Object.fromEntries(stations.map((station) => [station.code, station.name]));
const SERVICE_START_MINUTES = 6 * 60 + 30;
const SERVICE_END_MINUTES = 25 * 60;
const BETWEEN_STATIONS_SECONDS = 105;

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

let selectedStation = null;
let refreshTimer = null;
let serviceAlertShown = false;

function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function renderStationOptions() {
  stationOptions.innerHTML = stations
    .map((station) => `<option value="${station.name}"></option>`)
    .join("");
  stationSelect.innerHTML = [
    '<option value="">Escolher estação</option>',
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
  return `Metro ${station.name} Lisboa`;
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
  return destinationNames[key] || stationNamesByCode[key] || (key ? `Destino ${key}` : "Destino");
}

function normalizeLine(value) {
  const text = normalizeText(String(value || ""));

  if (["am", "amarela", "yellow"].includes(text)) return "Amarela";
  if (["az", "azul", "blue"].includes(text)) return "Azul";
  if (["vd", "vr", "verde", "green"].includes(text)) return "Verde";
  if (["vm", "vermelha", "red"].includes(text)) return "Vermelha";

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
  if (train.seconds === 0) return "Agora";
  if (train.seconds != null) {
    const minutes = Math.floor(train.seconds / 60);
    const seconds = train.seconds % 60;
    if (minutes === 0) return `${seconds} seg`;
    return `${minutes} min ${seconds.toString().padStart(2, "0")} seg`;
  }
  if (train.minutes === 0) return "Agora";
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
    trains.innerHTML = "<p>Sem tempos disponíveis para esta estação neste momento.</p>";
    return;
  }

  trains.className = "trains";
  const labels = ["Próximo", "Seguinte", "A seguir"];
  trains.innerHTML = groups
    .map((group) => `
      <article class="direction ${group.source === "estimated" ? "estimated" : "live"}">
        <div class="direction-header">
          <strong class="direction-title" aria-label="${group.line} Sentido ${group.destination}">
            <span class="selected-line ${lineClass[group.line] || ""}" aria-hidden="true"></span>
            <span>Sentido - ${group.destination}</span>
          </strong>
          <span class="source-badge ${group.source === "estimated" ? "estimated" : "live"}">
            ${group.source === "estimated" ? "Estimado" : "Tempo real"}
          </span>
        </div>
        ${group.trains
          .map((train, index) => `
            <div class="train-row">
              <div>
                <strong>${labels[index] || `Previsão ${index + 1}`}</strong>
                <div class="train-meta">
                  ${train.source === "estimated" ? "Estimativa por horário/intervalo" : train.time ? `Dados reais das ${train.time}` : "Dados em tempo real"}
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
    setNotice("Alguns sentidos ainda não têm dados em tempo real. Esses tempos aparecem marcados como estimados e serão substituídos automaticamente quando a API oficial voltar a responder.");
  } else if (hasEstimated) {
    setNotice("Sem dados em tempo real para esta estação neste momento. A mostrar tempos estimados por horário/intervalo.");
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
    ? `Atualizado ${new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}`
    : state === "estimated"
      ? "A mostrar estimativas"
    : "Sem dados reais";
}

async function loadStation() {
  if (!selectedStation) return;

  results.classList.add("visible");
  reloadButton.disabled = true;
  selectedName.textContent = selectedStation.name;
  renderSelectedLines(selectedStation);
  setNotice("");

  try {
    const response = await fetch(`/api/waiting/${selectedStation.code}`);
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
    setNotice("Não foi possível carregar tempos reais. A mostrar estimativas por horário/intervalo até a API oficial voltar a responder.");
  } finally {
    reloadButton.disabled = false;
  }
}

async function loadLineStatus() {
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
          <span class="status-note">${isLineOperational(value) ? "circulação normal" : "atenção à circulação"}</span>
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
  const text = String(value || "Indisponível").trim();
  return text.toLowerCase() === "ok" ? "Operacional" : text;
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
  openMapsLink.setAttribute("aria-label", `Abrir ${station.name} no Google Maps`);
  setLocationExpanded(false);
}

function selectStation(code) {
  selectedStation = stations.find((station) => station.code === code);
  if (!selectedStation) return;

  stationSearch.value = selectedStation.name;
  stationSelect.value = selectedStation.code;
  updateLocation(selectedStation);
  loadStation();

  if (refreshTimer) window.clearInterval(refreshTimer);
  refreshTimer = window.setInterval(loadStation, 20000);
}

function activateView(viewId) {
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

renderStationOptions();
loadLineStatus();
window.setInterval(loadLineStatus, 60000);
