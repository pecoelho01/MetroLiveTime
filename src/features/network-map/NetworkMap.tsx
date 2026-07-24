"use client";

import type { Route } from "next";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { liveTrainsFromPayload, type LiveTrain } from "@/features/network-map/live-map";
import { stationSlug } from "@/networks/routing";
import type { NetworkConfig } from "@/networks/types";

interface ProjectedPoint {
  x: number;
  y: number;
}

const VIEWBOX_WIDTH = 1_240;
const VIEWBOX_HEIGHT = 900;
const PADDING = 80;

function createProjection(network: NetworkConfig): Record<string, ProjectedPoint> {
  const entries = Object.entries(network.coordinates).filter(([code]) => (
    network.stations.some((station) => station.code === code)
  ));
  const latitudes = entries.map(([, [latitude]]) => latitude);
  const longitudes = entries.map(([, [, longitude]]) => longitude);
  const minimumLatitude = Math.min(...latitudes);
  const maximumLatitude = Math.max(...latitudes);
  const minimumLongitude = Math.min(...longitudes);
  const maximumLongitude = Math.max(...longitudes);

  return Object.fromEntries(entries.map(([code, [latitude, longitude]]) => {
    const x = PADDING + ((longitude - minimumLongitude) / Math.max(maximumLongitude - minimumLongitude, 0.0001)) * (VIEWBOX_WIDTH - PADDING * 2);
    const y = PADDING + ((maximumLatitude - latitude) / Math.max(maximumLatitude - minimumLatitude, 0.0001)) * (VIEWBOX_HEIGHT - PADDING * 2);
    return [code, { x, y }];
  }));
}

function linePoints(route: string[], points: Record<string, ProjectedPoint>): string {
  return route.flatMap((code) => {
    const point = points[code];
    return point ? [`${point.x.toFixed(1)},${point.y.toFixed(1)}`] : [];
  }).join(" ");
}

export function NetworkMap({ network }: { network: NetworkConfig }) {
  const searchParams = useSearchParams();
  const followedTrain = searchParams?.get("comboio") || "";
  const [lineFilter, setLineFilter] = useState("all");
  const [zoom, setZoom] = useState(1);
  const [trains, setTrains] = useState<LiveTrain[]>([]);
  const [loading, setLoading] = useState(network.id === "lisbon");
  const [error, setError] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [selectedTrain, setSelectedTrain] = useState<LiveTrain | null>(null);
  const points = useMemo(() => createProjection(network), [network]);

  useEffect(() => {
    if (network.id !== "lisbon") return;
    let cancelled = false;

    async function refresh() {
      try {
        const response = await fetch("/api/waiting/ALL", { cache: "no-store" });
        const payload: unknown = await response.json();
        if (!response.ok) throw new Error("Tempo real indisponível");
        if (cancelled) return;
        const nextTrains = liveTrainsFromPayload(payload, network);
        setTrains(nextTrains);
        setError(false);
        setUpdatedAt(new Date());
        const trainIdParts = followedTrain.split("|");
        if (trainIdParts.length >= 4) {
          const [line, , , vehicleId] = trainIdParts;
          setSelectedTrain(nextTrains.find((train) => train.line === line && train.vehicleId === vehicleId) || null);
          setLineFilter(line);
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void refresh();
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 10_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [followedTrain, network]);

  if (network.id !== "lisbon") {
    return (
      <section id="mapView" className="view active">
        <section className="results visible map-results">
          <div className="section-heading"><p className="eyebrow">Mapa da rede</p><h2>Diagrama do metro</h2></div>
          <div className="network-map"><div className="map-empty">O mapa em tempo real está disponível apenas para o Metro de Lisboa.</div></div>
        </section>
      </section>
    );
  }

  const visibleLines = Object.entries(network.lineRoutes).filter(([line]) => lineFilter === "all" || line === lineFilter);
  const visibleStations = network.stations.filter((station) => (
    points[station.code] && station.lines.some((line) => lineFilter === "all" || line === lineFilter)
  ));
  const visibleTrains = trains.filter((train) => lineFilter === "all" || train.line === lineFilter);

  return (
    <section id="mapView" className="view active">
      <section className="results visible map-results">
        <div className="section-heading"><p className="eyebrow">Mapa da rede</p><h2>Mapa em tempo real</h2></div>
        <section className="map-dashboard" aria-label="Resumo operacional">
          <article className="map-dashboard-card map-dashboard-card--primary">
            <div className="map-dashboard-card__top">
              <span className="map-dashboard-card__label"><span className="map-live-dot" />Em tempo real</span>
              <span className="map-dashboard-card__context">Agora</span>
            </div>
            <div className="map-live-metric"><strong>{loading ? "–" : trains.length}</strong><span>comboios</span></div>
            <span className="map-dashboard-card__meta">
              {error ? "Não foi possível atualizar" : updatedAt ? `Atualizado às ${updatedAt.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}` : "A ligar ao tempo real"}
            </span>
          </article>
          <article className="map-dashboard-card map-dashboard-card--wide map-dashboard-card--frequency">
            <div className="map-dashboard-card__top"><span className="map-dashboard-card__label">Frequência esperada</span></div>
            <div className="map-frequency-grid">
              {network.statusLines.map((line) => (
                <span className="map-frequency-pill" key={line}>
                  <span className={`network-map__filter-dot ${network.lineClass[line] || ""}`} />
                  <strong>{network.lineHeadwayMinutes[line]} m</strong><small>{line}</small>
                </span>
              ))}
            </div>
          </article>
        </section>

        <div className="network-map">
          <div className="network-map__status" role="status">
            {loading ? "A carregar comboios em tempo real…" : error ? "Não foi possível carregar os comboios em tempo real." : `${visibleTrains.length} comboios visíveis`}
          </div>
          <div className="network-map__filters" aria-label="Filtrar linhas do mapa">
            {["all", ...network.statusLines].map((line) => (
              <button
                type="button"
                className={lineFilter === line ? "active" : ""}
                aria-pressed={lineFilter === line}
                key={line}
                onClick={() => setLineFilter(line)}
              >
                {line === "all" ? null : <span className={`network-map__filter-dot ${network.lineClass[line] || ""}`} />}
                <span>{line === "all" ? "Todos" : line}</span>
              </button>
            ))}
          </div>
          <div className="network-map__zoom" aria-label="Zoom do mapa">
            <button type="button" aria-label="Aumentar zoom" disabled={zoom >= 2.4} onClick={() => setZoom((value) => Math.min(2.4, value + 0.25))}>+</button>
            <button type="button" aria-label="Diminuir zoom" disabled={zoom <= 0.75} onClick={() => setZoom((value) => Math.max(0.75, value - 0.25))}>−</button>
          </div>
          <div className="network-map__scroller">
            <svg
              className="network-map__svg"
              viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
              role="img"
              aria-label="Mapa do metro em tempo real"
              style={{ width: `${VIEWBOX_WIDTH * zoom}px`, maxWidth: "none" }}
            >
              <rect className="network-map__background" width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} />
              <g className="metro-map-lines">
                {visibleLines.map(([line, route]) => (
                  <polyline className={`metro-map-line ${network.lineClass[line] || ""}`} points={linePoints(route, points)} key={line} />
                ))}
              </g>
              <g className="metro-map-stations">
                {visibleStations.map((station) => {
                  const point = points[station.code];
                  return (
                    <Link
                      href={`/${network.slug}/estacoes/${stationSlug(station, network)}` as Route}
                      aria-label={`Ver tempos de ${station.name}`}
                      key={station.code}
                    >
                      <g className={`metro-map-station${station.lines.length > 1 ? " interchange" : ""}`}>
                        <title>{station.name}</title>
                        <circle className="metro-map-station__building" cx={point.x} cy={point.y} r={station.lines.length > 1 ? 8 : 5} />
                        <text className="metro-map-station__label" x={point.x + 12} y={point.y - 9}>{station.name}</text>
                        <circle className="map-hitbox" cx={point.x} cy={point.y} r="18" />
                      </g>
                    </Link>
                  );
                })}
              </g>
              <g className="live-train-layer">
                {visibleTrains.map((train) => {
                  const point = points[train.stationCode];
                  if (!point) return null;
                  const active = selectedTrain?.id === train.id;
                  return (
                    <g
                      className={`metro-map-train ${network.lineClass[train.line] || ""}${active ? " selected" : ""}`}
                      transform={`translate(${point.x} ${point.y})`}
                      role="button"
                      tabIndex={0}
                      key={train.id}
                      onClick={() => setSelectedTrain(train)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") setSelectedTrain(train);
                      }}
                    >
                      <circle className="metro-map-train__body" r="11" />
                      <text className="metro-map-train__label" textAnchor="middle" y="4">{train.vehicleId.slice(-2)}</text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
          <p className="network-map__attribution">Dados cartográficos e operacionais das respetivas fontes abertas.</p>
          {selectedTrain ? (
            <aside className="live-train-details">
              <div className="live-train-details__top">
                <strong>Detalhes do metro</strong>
                <button className="live-train-details__close" type="button" onClick={() => setSelectedTrain(null)}>×</button>
              </div>
              <dl>
                <div><dt>Linha</dt><dd>{selectedTrain.line}</dd></div>
                <div><dt>Próxima estação</dt><dd>{network.stations.find((station) => station.code === selectedTrain.stationCode)?.name}</dd></div>
                <div><dt>Tempo</dt><dd>{selectedTrain.seconds} s</dd></div>
              </dl>
            </aside>
          ) : null}
        </div>
      </section>
    </section>
  );
}
