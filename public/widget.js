const params = new URLSearchParams(window.location.search);
const networkId = params.get("network") === "porto" ? "porto" : "lisbon";
const stationCode = params.get("station") || "";
const stationNameParam = params.get("name") || "";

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

const lineClass = {
  Amarela: "yellow",
  Azul: "blue",
  Verde: "green",
  Vermelha: "red",
  A: "porto-a",
  B: "porto-b",
  Bx: "porto-b",
  C: "porto-c",
  D: "porto-d",
  E: "porto-e",
  F: "porto-f",
};

const SERVICE_START_MINUTES = 6 * 60 + 30;
const SERVICE_END_MINUTES = 25 * 60;
const BETWEEN_STATIONS_SECONDS = 105;
const portoData = window.PORTO_METRO_DATA || {};
const widgetNetwork = document.querySelector("#widgetNetwork");
const widgetStation = document.querySelector("#widgetStation");
const widgetRefresh = document.querySelector("#widgetRefresh");
const widgetUpdated = document.querySelector("#widgetUpdated");
const widgetSyncDot = document.querySelector("#widgetSyncDot");
const widgetNotice = document.querySelector("#widgetNotice");
const widgetTrains = document.querySelector("#widgetTrains");

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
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
  if (Array.isArray(value)) return value.flatMap((item) => flattenRecords(item, inherited));
  if (!value || typeof value !== "object") return [];

  const entries = Object.entries(value);
  const hasNestedCollections = entries.some(([, entryValue]) => {
    return Array.isArray(entryValue) || (entryValue && typeof entryValue === "object");
  });

  if (!hasNestedCollections) return [{ ...inherited, ...value }];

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
  const match = String(value).trim().match(/(\d+)/);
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

function stationNameByCode(code) {
  return portoData.stations?.find((station) => station.code === code)?.name || stationNameParam || code || "Estação";
}

function destinationLabel(value) {
  const key = String(value || "");
  const portoName = portoData.stations?.find((station) => station.code === key)?.name;
  return destinationNames[key] || portoName || (key ? `Destino ${key}` : "Destino");
}

function resolveDestinationCode(value) {
  const key = String(value || "").trim();
  if (!key) return "";
  if (portoData.stations?.some((station) => station.code === key)) return key;

  const label = destinationLabel(key);
  const normalizedValues = [key, label].map(normalizeText);
  const station = portoData.stations?.find((item) => normalizedValues.includes(normalizeText(item.name)));

  return station?.code || key;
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

function lineFromDestination(value, apiLine) {
  const normalizedApiLine = normalizeLine(apiLine);
  if (normalizedApiLine) return normalizedApiLine;

  const key = String(value || "");
  const options = destinationLineOptions[key] || (destinationLines[key] ? [destinationLines[key]] : []);
  return options[0] || "";
}

function expandTrainItem(item) {
  const rawDestinationCode = getField(item, ["destino", "destination", "sentido", "direcao", "direccao"]);
  const line = lineFromDestination(rawDestinationCode, getField(item, ["linha", "line"]));
  const apiPredictions = [
    [getField(item, ["tempochegada1"]), getField(item, ["destino1", "destination1"])],
    [getField(item, ["tempochegada2"]), getField(item, ["destino2", "destination2"])],
    [getField(item, ["tempochegada3"]), getField(item, ["destino3", "destination3"])],
  ].filter(([value]) => value != null);

  if (apiPredictions.length) {
    return apiPredictions
      .map(([value, resolvedDestination]) => {
        const predictionDestination = resolvedDestination || rawDestinationCode;
        return {
          destination: String(destinationLabel(predictionDestination)),
          destinationCode: String(resolveDestinationCode(predictionDestination)),
          line: String(line),
          seconds: parseArrivalSeconds(value),
          time: formatApiTimestamp(getField(item, ["hora"])),
          source: "live",
        };
      })
      .filter((train) => train.seconds != null);
  }

  const destinationCode = resolveDestinationCode(rawDestinationCode);
  const destination = destinationLabel(rawDestinationCode);

  const waitValue = getField(item, ["tempoespera", "tempo", "minutos", "minutes", "temporestante"]);
  const timeValue = getField(item, ["hora", "horachegada", "previsao", "previsto", "arrival"]);

  return [{
    destination: String(destination),
    destinationCode: String(destinationCode),
    line: String(line),
    minutes: parseMinutes(waitValue),
    time: timeValue ? String(timeValue) : null,
    source: "live",
  }];
}

function minutesSinceServiceDay(date) {
  const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  return minutes < 3 * 60 ? minutes + 24 * 60 : minutes;
}

function isReachableDirection(line, originStationCode, destinationCode) {
  const route = portoData.lineRoutes?.[line] || [];
  const stationIndex = route.indexOf(originStationCode);
  const destinationIndex = route.indexOf(destinationCode);

  if (!line || !originStationCode || !destinationCode) return true;
  if (!route.length || stationIndex < 0 || destinationIndex < 0) return true;
  if (stationIndex === destinationIndex) return false;

  const originIndex = destinationIndex === 0 ? route.length - 1 : 0;

  if (destinationIndex > originIndex && stationIndex > destinationIndex) return false;
  if (destinationIndex < originIndex && stationIndex < destinationIndex) return false;

  return true;
}

function estimatePortoArrivals(line, destinationCode, now = new Date()) {
  const route = portoData.lineRoutes?.[line] || [];
  const stationIndex = route.indexOf(stationCode);
  const destinationIndex = route.indexOf(destinationCode);
  const originIndex = destinationIndex === 0 ? route.length - 1 : 0;

  if (!isReachableDirection(line, stationCode, destinationCode)) return [];
  if (stationIndex < 0 || destinationIndex < 0) return [];

  const headwaySeconds = (portoData.lineHeadwayMinutes?.[line] || 9) * 60;
  const offsetSeconds = Math.abs(stationIndex - originIndex) * BETWEEN_STATIONS_SECONDS;
  const nowSeconds = Math.round(minutesSinceServiceDay(now) * 60);
  const arrivals = [];

  for (let departure = SERVICE_START_MINUTES * 60; departure <= SERVICE_END_MINUTES * 60 && arrivals.length < 3; departure += headwaySeconds) {
    const seconds = departure + offsetSeconds - nowSeconds;
    if (seconds >= 0) {
      arrivals.push({
        destination: destinationLabel(destinationCode),
        line,
        seconds,
        source: "estimated",
      });
    }
  }

  return arrivals;
}

function portoEstimates() {
  const station = portoData.stations?.find((item) => item.code === stationCode);
  if (!station) return [];

  return station.lines.flatMap((line) => {
    return (portoData.lineTerminals?.[line] || [])
      .filter((destinationCode) => isReachableDirection(line, stationCode, destinationCode))
      .flatMap((destinationCode) => estimatePortoArrivals(line, destinationCode));
  });
}

function groupTrains(items) {
  const groups = new Map();

  items
    .filter((train) => isReachableDirection(train.line, stationCode, train.destinationCode))
    .forEach((train) => {
    const key = `${train.line} ${train.destination}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(train);
  });

  return [...groups.values()].map((group) => ({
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
    if (minutes === 0) return `${seconds} s`;
    return `${minutes} m ${seconds.toString().padStart(2, "0")} s`;
  }
  if (train.minutes === 0) return "Agora";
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

function setUpdated(state) {
  const ok = state === "live" || state === "mixed";
  widgetSyncDot.classList.toggle("ok", ok);
  widgetSyncDot.classList.toggle("estimated", state === "estimated" || state === "mixed");
  widgetUpdated.textContent = state === "estimated"
    ? "Estimado"
    : `Atualizado ${new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}`;
}

function renderGroups(groups) {
  if (!groups.length) {
    widgetTrains.className = "trains empty";
    widgetTrains.innerHTML = "<p>Sem tempos disponíveis.</p>";
    return;
  }

  widgetTrains.className = "trains widget-trains";
  widgetTrains.innerHTML = groups
    .map((group) => `
      <article class="direction ${group.source === "estimated" ? "estimated" : "live"} line-${lineClass[group.line] || "default"}">
        <div class="direction-header">
          <strong class="direction-title">
            <span>${group.destination}</span>
          </strong>
          <span class="source-badge ${group.source === "estimated" ? "estimated" : "live"}">${group.source === "estimated" ? "Estimado" : "Tempo real"}</span>
        </div>
        ${group.trains.map((train, index) => `
          <div class="train-row">
            <div>
              <strong>${index === 0 ? "Próximo" : index === 1 ? "Seguinte" : "A seguir"}</strong>
              ${train.source === "estimated" ? `<div class="train-meta">Horário estimado</div>` : ""}
            </div>
            <div class="time ${waitColorClass(train)}">${formatWait(train)}</div>
          </div>
        `).join("")}
      </article>
    `)
    .join("");
}

async function loadWidget() {
  if (!stationCode) {
    widgetTrains.className = "trains empty";
    widgetTrains.innerHTML = "<p>Escolhe uma estação na app principal para criar o widget.</p>";
    return;
  }

  widgetRefresh.disabled = true;
  widgetNotice.hidden = true;

  if (networkId === "porto") {
    const groups = groupTrains(portoEstimates());
    renderGroups(groups);
    setUpdated("estimated");
    widgetNotice.textContent = "Porto usa horários estimados.";
    widgetNotice.hidden = false;
    widgetRefresh.disabled = false;
    return;
  }

  try {
    const response = await fetch(`/api/waiting/${stationCode}`);
    const data = await response.json();
    if (!response.ok) throw data;

    const groups = groupTrains(asArray(data).flatMap(expandTrainItem));
    renderGroups(groups);
    setUpdated("live");
  } catch {
    widgetTrains.className = "trains empty";
    widgetTrains.innerHTML = "<p>Não foi possível carregar tempos reais.</p>";
    widgetUpdated.textContent = "Sem dados reais";
  } finally {
    widgetRefresh.disabled = false;
  }
}

widgetNetwork.textContent = networkId === "porto" ? "Metro do Porto" : "Metro de Lisboa";
widgetStation.textContent = stationNameByCode(stationCode);
widgetRefresh.addEventListener("click", loadWidget);
loadWidget();
window.setInterval(loadWidget, 20000);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}
