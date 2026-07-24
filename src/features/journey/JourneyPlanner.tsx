"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createDepartureGroups,
  directionSide,
} from "@/features/departures/departures";
import {
  bestDestinationStation,
  distanceInMeters,
  findJourneyPath,
  journeyDirection,
  type JourneySegment,
} from "@/features/journey/journey-planner";
import { journeyAccessGuides, lisbonTransportInterfaces } from "@/features/journey/data";
import { normalizeText } from "@/lib/text";
import type { NetworkConfig, Station } from "@/networks/types";

interface DestinationSuggestion {
  type: "station" | "place";
  label: string;
  name: string;
  coordinates: [number, number];
  stationCode?: string;
}

interface RecommendedExit {
  label: string;
  latitude: number;
  longitude: number;
  elevator?: boolean;
}

interface JourneyResult {
  origin: Station;
  destination: Station;
  place: DestinationSuggestion;
  segments: JourneySegment[];
  walkingDistance: number;
  recommendedExit: RecommendedExit | null;
  fullTransitOnly?: boolean;
}

const BETWEEN_STATIONS_SECONDS = 105;
const TRANSFER_SECONDS = 4 * 60;
const MAX_METRO_WALKING_DISTANCE = 1_200;

function formatTime(date: Date): string {
  return date.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
}

function formatDistance(distance: number): string {
  return distance < 1_000 ? `${Math.round(distance / 10) * 10} m` : `${(distance / 1_000).toFixed(1)} km`;
}

function accessGuide(
  network: NetworkConfig,
  station: Station,
  type: "entrance" | "exit",
  destinationQuery = "",
  recommendedExit: RecommendedExit | null = null,
): string {
  if (type === "exit" && recommendedExit?.label) return recommendedExit.label;

  const allGuides = journeyAccessGuides as unknown as Record<
    string,
    Record<string, {
      entrance?: string;
      exit?: string;
      alternatives?: Array<{ keywords: string[]; label: string }>;
    }>
  >;
  const guide = allGuides[network.id]?.[station.code];
  if (!guide) {
    return type === "entrance"
      ? `Usa o acesso principal da estação ${station.name}.`
      : `Segue a sinalização para a saída principal de ${station.name}.`;
  }

  if (type === "exit" && guide.alternatives) {
    const query = normalizeText(destinationQuery);
    const alternative = guide.alternatives.find((item) => (
      item.keywords.some((keyword) => query.includes(normalizeText(keyword)))
    ));
    if (alternative) return alternative.label;
  }
  return guide[type] || station.name;
}

async function findRecommendedExit(
  station: Station,
  destination: [number, number],
  network: NetworkConfig,
): Promise<RecommendedExit | null> {
  const coordinates = network.coordinates[station.code];
  if (!coordinates || network.id !== "lisbon") return null;

  try {
    const params = new URLSearchParams({
      name: station.name,
      code: station.code,
      lat: String(coordinates[0]),
      lon: String(coordinates[1]),
    });
    const response = await fetch(`/api/station-exits?${params}`);
    const exits = await response.json() as RecommendedExit[];
    if (!response.ok || !Array.isArray(exits) || exits.length === 0) return null;

    const selected = exits.sort((left, right) => {
      return distanceInMeters([left.latitude, left.longitude], destination)
        - distanceInMeters([right.latitude, right.longitude], destination);
    })[0];
    return {
      ...selected,
      label: `${selected.elevator ? "Elevador — " : ""}${selected.label || "Saída recomendada"}`,
    };
  } catch {
    return null;
  }
}

function journeyMapsUrl(result: JourneyResult): string {
  const origin = result.recommendedExit
    ? `${result.recommendedExit.latitude},${result.recommendedExit.longitude}`
    : `${result.destination.name} metro`;
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(result.place.coordinates.join(","))}&travelmode=walking`;
}

function fullTransitMapsUrl(origin: Station, place: DestinationSuggestion, network: NetworkConfig): string {
  const coordinates = network.coordinates[origin.code];
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(coordinates?.join(",") || origin.name)}&destination=${encodeURIComponent(place.coordinates.join(","))}&travelmode=transit`;
}

function JourneyResults({ result, network }: { result: JourneyResult; network: NetworkConfig }) {
  const [liveWaits, setLiveWaits] = useState<Record<number, number[]>>({});

  useEffect(() => {
    if (result.fullTransitOnly || network.dataMode !== "live" || result.segments.length === 0) {
      setLiveWaits({});
      return;
    }

    let cancelled = false;
    async function refreshLiveTimes() {
      const waits = await Promise.all(result.segments.map(async (segment) => {
        const start = network.stations.find((station) => station.code === segment.codes[0]);
        const targetCode = segment.codes.at(-1) || "";
        if (!start) return [];

        try {
          const response = await fetch(`/api/waiting/${start.code}`, { cache: "no-store" });
          const payload: unknown = await response.json();
          if (!response.ok) return [];
          const targetSide = directionSide(segment.line, start.code, targetCode, network);
          return createDepartureGroups(payload, start, network)
            .flatMap((group) => group.trains)
            .filter((train) => (
              train.source === "live"
              && train.line === segment.line
              && directionSide(
                segment.line,
                start.code,
                train.directionDestinationCode || train.destinationCode,
                network,
              ) === targetSide
              && train.seconds != null
            ))
            .map((train) => train.seconds as number)
            .sort((left, right) => left - right)
            .slice(0, 3);
        } catch {
          return [];
        }
      }));

      if (!cancelled) {
        setLiveWaits(Object.fromEntries(waits.map((values, index) => [index, values])));
      }
    }

    void refreshLiveTimes();
    const timer = window.setInterval(() => {
      if (!document.hidden) void refreshLiveTimes();
    }, 10_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [network, result]);

  if (result.fullTransitOnly) {
    return (
      <section className="results visible journey-results">
        <div className="journey-summary">
          <div><p className="eyebrow">Planeador de viagem</p><h2>{result.origin.name} <span>→</span> {result.place.label}</h2></div>
          <div className="journey-summary__meta"><strong>Consultar o percurso completo</strong><span>Sem interface recomendado automaticamente</span></div>
        </div>
        <div className="journey-timeline">
          <article className="journey-transit-card">
            <span className="journey-transit-card__icon" aria-hidden="true">↗</span>
            <div>
              <strong>Consultar o percurso completo</strong>
              <p>Não existe uma ligação intermédia suficientemente segura para este destino.</p>
              <a href={fullTransitMapsUrl(result.origin, result.place, network)} target="_blank" rel="noreferrer">Ver percurso completo no Google Maps</a>
            </div>
          </article>
        </div>
      </section>
    );
  }

  const now = new Date();
  let cursor = new Date(now);
  const renderedSegments = result.segments.map((segment, index) => {
    if (index > 0) cursor = new Date(cursor.getTime() + TRANSFER_SECONDS * 1_000);
    const estimatedWait = Math.round((network.lineHeadwayMinutes[segment.line] || 9) * 30);
    const segmentLiveWaits = liveWaits[index] || [];
    const waitSeconds = segmentLiveWaits[0] ?? estimatedWait;
    const departure = new Date(cursor.getTime() + waitSeconds * 1_000);
    const arrival = new Date(departure.getTime() + (segment.codes.length - 1) * BETWEEN_STATIONS_SECONDS * 1_000);
    const start = network.stations.find((station) => station.code === segment.codes[0])!;
    const end = network.stations.find((station) => station.code === segment.codes.at(-1))!;
    const direction = journeyDirection(segment, network);
    cursor = arrival;
    return { segment, departure, arrival, start, end, direction, liveWaits: segmentLiveWaits };
  });

  const duration = Math.max(1, Math.ceil((cursor.getTime() - now.getTime()) / 60_000) + Math.ceil(result.walkingDistance / 80));
  const stationCount = result.segments.reduce((total, segment) => total + segment.codes.length - 1, 0);

  return (
    <section className="results visible journey-results">
      <div className="journey-summary">
        <div><p className="eyebrow">Planeador de viagem</p><h2>{result.origin.name} <span>→</span> {result.place.label}</h2></div>
        <div className="journey-summary__meta">
          <strong>{duration} m</strong>
          <span>{stationCount} {stationCount === 1 ? "estação" : "estações"} · {Math.max(0, result.segments.length - 1)} transbordos · tempos estimados</span>
        </div>
      </div>
      <div className="journey-timeline">
        {renderedSegments.length === 0 ? (
          <div className="journey-walk-only">
            <strong>Já estás na estação mais conveniente: {result.origin.name}</strong>
            <span>Cerca de {formatDistance(result.walkingDistance)} a pé até ao destino</span>
          </div>
        ) : renderedSegments.map(({ segment, departure, arrival, start, end, direction, liveWaits: segmentLiveWaits }, index) => (
          <article className="journey-leg" key={`${segment.line}-${start.code}-${end.code}`}>
            <div className="journey-node">
              <time>{formatTime(departure)}</time>
              <span className={`journey-node__marker ${network.lineClass[segment.line] || ""}`} />
              <div>
                <strong>{start.name}</strong>
                <span>{index === 0 ? "Partida" : `Transbordo para a linha ${segment.line}`}</span>
                <div className={`journey-upcoming-trains ${segmentLiveWaits.length ? "live" : "estimated"}`}>
                  <span>Próximos metros</span>
                  <div>
                    {(segmentLiveWaits.length
                      ? segmentLiveWaits
                      : [0, 1, 2].map((offset) => Math.round((network.lineHeadwayMinutes[segment.line] || 9) * (30 + offset * 60)))
                    ).map((seconds, waitIndex) => (
                      <strong key={`${seconds}-${waitIndex}`}>
                        {seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} m`}
                      </strong>
                    ))}
                  </div>
                  <small>{segmentLiveWaits.length ? "Tempo real" : "Estimativa por horário/intervalo"}</small>
                </div>
              </div>
            </div>
            <div className={`journey-ride line-${network.lineClass[segment.line] || "default"}`}>
              <span className={`selected-line ${network.lineClass[segment.line] || ""}`} />
              <strong>Linha {segment.line}, sentido {direction?.name || "terminal"}</strong>
              <span>{segment.codes.length - 1} estações</span>
            </div>
            <div className="journey-node">
              <time>{formatTime(arrival)}</time>
              <span className={`journey-node__marker ${network.lineClass[segment.line] || ""}`} />
              <div><strong>{end.name}</strong><span>{index === renderedSegments.length - 1 ? "Chegada" : "Transbordo"}</span></div>
            </div>
          </article>
        ))}
      </div>
      <div className="journey-access">
        <h3>Acessos recomendados</h3>
        <div className={`journey-access__grid${result.segments.length ? "" : " single"}`}>
          {result.segments.length ? (
            <article><span>Entrada · {result.origin.name}</span><strong>{accessGuide(network, result.origin, "entrance")}</strong></article>
          ) : null}
          <article>
            <span>Saída · {result.destination.name}</span>
            <strong>{accessGuide(network, result.destination, "exit", result.place.label, result.recommendedExit)}</strong>
            <p>Cerca de {formatDistance(result.walkingDistance)} a pé até ao destino</p>
            <a href={journeyMapsUrl(result)} target="_blank" rel="noreferrer">Ver percurso pedonal no mapa</a>
          </article>
        </div>
      </div>
    </section>
  );
}

export function JourneyPlanner({ network }: { network: NetworkConfig }) {
  const [originInput, setOriginInput] = useState("");
  const [destinationInput, setDestinationInput] = useState("");
  const [suggestions, setSuggestions] = useState<DestinationSuggestion[]>([]);
  const [selection, setSelection] = useState<DestinationSuggestion | null>(null);
  const [result, setResult] = useState<JourneyResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const localSuggestions = useMemo(() => {
    const query = normalizeText(destinationInput);
    if (query.length < 2) return [];
    return network.stations
      .filter((station) => normalizeText(`${station.name} ${station.code}`).includes(query))
      .flatMap((station): DestinationSuggestion[] => {
        const coordinates = network.coordinates[station.code];
        return coordinates ? [{
          type: "station",
          label: station.name,
          name: station.name,
          coordinates,
          stationCode: station.code,
        }] : [];
      })
      .slice(0, 5);
  }, [destinationInput, network]);

  useEffect(() => {
    setSuggestions(localSuggestions);
    const query = destinationInput.trim();
    if (query.length < 3 || selection?.label === query) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/geocode?q=${encodeURIComponent(query)}&network=${network.id}`, {
        signal: controller.signal,
      })
        .then(async (response) => {
          const places = await response.json() as Array<{ name: string; latitude: number; longitude: number }>;
          if (!response.ok || !Array.isArray(places)) return;
          const localNames = new Set(localSuggestions.map((item) => normalizeText(item.name)));
          const remote = places
            .filter((place) => !localNames.has(normalizeText(place.name)))
            .map((place): DestinationSuggestion => ({
              type: "place",
              label: place.name,
              name: place.name,
              coordinates: [place.latitude, place.longitude],
            }));
          setSuggestions([...localSuggestions, ...remote].slice(0, 6));
        })
        .catch(() => {
          // Mantém as sugestões locais quando a geocodificação falha.
        });
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [destinationInput, localSuggestions, network.id, selection?.label]);

  async function planJourney(event: FormEvent) {
    event.preventDefault();
    setError("");
    setResult(null);

    const origin = network.stations.find((station) => (
      normalizeText(station.name) === normalizeText(originInput)
      || normalizeText(station.code) === normalizeText(originInput)
    ));
    if (!origin || !destinationInput.trim()) {
      setError("Seleciona uma estação de início válida.");
      return;
    }

    setLoading(true);
    try {
      let destination = selection;
      if (!destination || normalizeText(destination.label) !== normalizeText(destinationInput)) {
        const exactStation = network.stations.find((station) => (
          normalizeText(station.name) === normalizeText(destinationInput)
        ));
        if (exactStation && network.coordinates[exactStation.code]) {
          destination = {
            type: "station",
            label: exactStation.name,
            name: exactStation.name,
            coordinates: network.coordinates[exactStation.code],
            stationCode: exactStation.code,
          };
        } else {
          const response = await fetch(`/api/geocode?q=${encodeURIComponent(destinationInput)}&network=${network.id}`);
          const places = await response.json() as Array<{ name: string; latitude: number; longitude: number }>;
          if (!response.ok || !places[0]) throw new Error("destination_not_found");
          destination = {
            type: "place",
            label: places[0].name,
            name: places[0].name,
            coordinates: [places[0].latitude, places[0].longitude],
          };
        }
      }

      const recommendation = bestDestinationStation(origin, destination.coordinates, network);
      if (!recommendation) throw new Error("route_not_found");

      if (recommendation.walkingDistance > MAX_METRO_WALKING_DISTANCE) {
        const interfaces = lisbonTransportInterfaces as unknown as Array<{
          stationCode: string;
          keywords: string[];
        }>;
        const transportInterface = network.id === "lisbon"
          ? interfaces.find((item) => item.keywords.some((keyword) => normalizeText(destinationInput).includes(normalizeText(keyword))))
          : null;
        if (!transportInterface) {
          setResult({
            origin,
            destination: origin,
            place: destination,
            segments: [],
            walkingDistance: recommendation.walkingDistance,
            recommendedExit: null,
            fullTransitOnly: true,
          });
          return;
        }
        const interfaceStation = network.stations.find((station) => station.code === transportInterface.stationCode);
        if (!interfaceStation) throw new Error("route_not_found");
        const segments = interfaceStation.code === origin.code ? [] : findJourneyPath(origin, interfaceStation, network);
        if (!segments && interfaceStation.code !== origin.code) throw new Error("route_not_found");
        setResult({
          origin,
          destination: interfaceStation,
          place: destination,
          segments: segments || [],
          walkingDistance: 0,
          recommendedExit: await findRecommendedExit(interfaceStation, destination.coordinates, network),
        });
        return;
      }

      const recommendedExit = await findRecommendedExit(recommendation.station, destination.coordinates, network);
      const walkingDistance = recommendedExit
        ? distanceInMeters([recommendedExit.latitude, recommendedExit.longitude], destination.coordinates)
        : recommendation.walkingDistance;
      setOriginInput(origin.name);
      setResult({
        origin,
        destination: recommendation.station,
        place: destination,
        segments: recommendation.segments,
        walkingDistance,
        recommendedExit,
      });
    } catch (caughtError) {
      setError(caughtError instanceof Error && caughtError.message === "route_not_found"
        ? "Não foi possível encontrar uma ligação entre estas estações."
        : "Não foi possível encontrar esse destino nesta rede.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="journeyView" className="view active">
      <section className="results visible journey-panel">
        <div className="section-heading"><p className="eyebrow">Planeador de viagem</p><h2>Pesquisa a tua viagem</h2></div>
        <form className="journey-form" onSubmit={planJourney}>
          <div className="journey-fields">
            <label className="journey-field">
              <span>Estação de início</span>
              <input
                list="journeyStationOptions"
                type="search"
                value={originInput}
                onChange={(event) => setOriginInput(event.target.value)}
                autoComplete="off"
                required
                placeholder="Estação de partida"
              />
            </label>
            <label className="journey-field">
              <span>Para onde vais?</span>
              <div className="journey-destination-search">
                <input
                  type="search"
                  value={destinationInput}
                  onChange={(event) => {
                    setDestinationInput(event.target.value);
                    setSelection(null);
                  }}
                  autoComplete="off"
                  required
                  placeholder="Local, morada ou ponto de interesse"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-controls="journeyDestinationOptions"
                  aria-expanded={suggestions.length > 0}
                />
                {suggestions.length === 0 ? null : (
                  <div id="journeyDestinationOptions" className="journey-destination-options" role="listbox">
                    {suggestions.map((suggestion) => (
                      <button
                        className="journey-destination-option"
                        type="button"
                        role="option"
                        aria-selected={selection?.label === suggestion.label}
                        key={`${suggestion.type}-${suggestion.label}`}
                        onClick={() => {
                          setSelection(suggestion);
                          setDestinationInput(suggestion.label);
                          setSuggestions([]);
                        }}
                      >
                        <strong>{suggestion.label}</strong>
                        <span>{suggestion.type === "station" ? "Estação de metro" : "Local"}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </label>
          </div>
          <datalist id="journeyStationOptions">
            {network.stations.map((station) => <option value={station.name} key={station.code}>{station.code}</option>)}
          </datalist>
          <button className="journey-submit" type="submit" disabled={loading}>
            {loading ? "A localizar destino…" : "Pesquisar viagem"}
          </button>
        </form>
        <p className="journey-location-limit">O planeador pesquisa apenas destinos na Área Metropolitana {network.id === "porto" ? "do Porto" : "de Lisboa"}.</p>
        <p className="journey-attribution">
          <span>Pesquisa de locais por</span> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>
          {" · "}<span>Saídas por</span> <a href="https://perturbacoes.pt/" target="_blank" rel="noreferrer">Perturbações.pt</a>
        </p>
        {error ? <div className="journey-error" role="alert">{error}</div> : null}
      </section>
      {result ? <JourneyResults result={result} network={network} /> : null}
    </section>
  );
}
