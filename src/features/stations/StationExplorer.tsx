"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import {
  formatWait,
  liveMapTrainId,
  waitColorClass,
  type DepartureGroup,
} from "@/features/departures/departures";
import { useDepartures } from "@/features/departures/useDepartures";
import { useNetworkStatus } from "@/features/line-status/NetworkStatusProvider";
import { isLineInterrupted } from "@/features/line-status/status-utils";
import { StationDetails } from "@/features/stations/StationDetails";
import { normalizeText } from "@/lib/text";
import { stationSlug } from "@/networks/routing";
import type { NetworkConfig, Station } from "@/networks/types";

const trainLabels = ["Próximo comboio", "Segundo comboio", "Terceiro comboio"];

function distanceInMeters(
  first: [number, number],
  second: [number, number],
): number {
  const toRadians = (value: number) => value * Math.PI / 180;
  const [firstLatitude, firstLongitude] = first;
  const [secondLatitude, secondLongitude] = second;
  const latitudeDelta = toRadians(secondLatitude - firstLatitude);
  const longitudeDelta = toRadians(secondLongitude - firstLongitude);
  const a = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(toRadians(firstLatitude))
    * Math.cos(toRadians(secondLatitude))
    * Math.sin(longitudeDelta / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function DepartureCards({
  groups,
  station,
  network,
}: {
  groups: DepartureGroup[];
  station: Station;
  network: NetworkConfig;
}) {
  if (groups.length === 0) {
    return <div className="trains empty"><p>Sem tempos disponíveis para esta estação neste momento.</p></div>;
  }

  return (
    <div className="trains">
      {groups.map((group) => (
        <article
          className={`direction ${group.source} line-${network.lineClass[group.line] || "default"}`}
          key={`${group.line}-${group.destination}`}
        >
          <div className="direction-header">
            <strong className="direction-title" aria-label={`${group.line} sentido ${group.destination}`}>
              <span>Sentido - {group.destination}</span>
            </strong>
            <span className={`source-badge ${group.source}`}>
              {group.source === "estimated" ? "Estimado" : "Tempo real"}
            </span>
          </div>
          {group.trains.map((train, index) => {
            const followId = train.source === "live" ? liveMapTrainId(train, station, network) : "";
            return (
              <div className="train-row" key={`${train.vehicleId}-${train.destination}-${index}`}>
                <div>
                  <strong>{trainLabels[index] || `Previsão ${index + 1}`}</strong>
                  {train.source === "estimated" ? <div className="train-meta">Estimativa por horário/intervalo</div> : null}
                </div>
                <div className="train-actions">
                  <div className={`time ${waitColorClass(train)}`}>{formatWait(train)}</div>
                  {followId ? (
                    <Link
                      className="follow-train-button"
                      href={`/${network.slug}/mapa?comboio=${encodeURIComponent(followId)}&estacao=${station.code}` as Route}
                    >
                      <span>Seguir comboio</span>
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </article>
      ))}
    </div>
  );
}

export function StationExplorer({
  network,
  initialStation = null,
}: {
  network: NetworkConfig;
  initialStation?: Station | null;
}) {
  const router = useRouter();
  const [selectedStation, setSelectedStation] = useState<Station | null>(initialStation);
  const [search, setSearch] = useState(initialStation?.name || "");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [locationMessage, setLocationMessage] = useState("Usar estação mais próxima");
  const { groups, loading, estimatedFallback, updatedAt, refresh } = useDepartures(selectedStation, network);
  const { lines: lineStatuses } = useNetworkStatus();

  const storageKey = `metro-favorite-stations-${network.id}`;
  const isFullOutage = network.id === "lisbon"
    && lineStatuses.length === network.statusLines.length
    && lineStatuses.every(({ value }) => isLineInterrupted(value));

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "[]") as unknown;
      if (Array.isArray(stored)) {
        setFavorites(stored.filter((code): code is string => (
          typeof code === "string" && network.stations.some((station) => station.code === code)
        )));
      }
    } catch {
      setFavorites([]);
    }
  }, [network.stations, storageKey]);

  useEffect(() => {
    setSelectedStation(initialStation);
    setSearch(initialStation?.name || "");
  }, [initialStation]);

  const suggestions = useMemo(() => {
    const query = normalizeText(search);
    if (!query) return network.stations;
    return network.stations.filter((station) => (
      normalizeText(`${station.name} ${station.code}`).includes(query)
    ));
  }, [network.stations, search]);

  function selectStation(station: Station) {
    setSelectedStation(station);
    setSearch(station.name);
    router.push(`/${network.slug}/estacoes/${stationSlug(station, network)}` as Route);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    const exact = network.stations.find((station) => (
      normalizeText(station.name) === normalizeText(value)
      || normalizeText(station.code) === normalizeText(value)
    ));
    if (exact) selectStation(exact);
  }

  function toggleFavorite() {
    if (!selectedStation) return;
    const nextFavorites = favorites.includes(selectedStation.code)
      ? favorites.filter((code) => code !== selectedStation.code)
      : [...favorites, selectedStation.code];
    setFavorites(nextFavorites);
    localStorage.setItem(storageKey, JSON.stringify(nextFavorites));
  }

  function findNearestStation() {
    if (!navigator.geolocation) {
      setLocationMessage("Localização indisponível");
      return;
    }

    setLocationMessage("A procurar…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const candidates = network.stations.flatMap((station) => {
          const coordinates = network.coordinates[station.code];
          return coordinates
            ? [{ station, distance: distanceInMeters([coords.latitude, coords.longitude], coordinates) }]
            : [];
        });
        const nearest = candidates.sort((left, right) => left.distance - right.distance)[0];
        if (!nearest) {
          setLocationMessage("Sem estação encontrada");
          return;
        }
        selectStation(nearest.station);
        setLocationMessage(`Estação mais próxima: ${nearest.station.name}, a cerca de ${Math.round(nearest.distance)} m.`);
      },
      () => setLocationMessage("Permite a localização"),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  if (isFullOutage) {
    return (
      <section className="view active outage-view">
        <section className="outage-panel">
          <div className="topbar outage-topbar">
            <div><p className="eyebrow">Aviso de circulação</p><h1>Metro de Lisboa fora de serviço</h1></div>
            <div className="top-actions"><ThemeToggle /><Link className="switch-button" href="/">Mudar metro</Link></div>
          </div>
          <p className="outage-copy">As quatro linhas do Metro de Lisboa estão fora de serviço neste momento. A pesquisa de estações fica indisponível até a circulação ser retomada.</p>
        </section>
      </section>
    );
  }

  const favoriteStations = favorites.flatMap((code) => {
    const station = network.stations.find((candidate) => candidate.code === code);
    return station ? [station] : [];
  });

  return (
    <section id="homeView" className="view active">
      <div className="picker">
        <div className="topbar">
          <div><p className="eyebrow">{network.label}</p><h1>Próximos metros</h1></div>
          <div className="top-actions">
            <ThemeToggle />
            <Link className="switch-button" href="/">Mudar metro</Link>
            <div className="refresh">
              <span className={`dot${updatedAt ? " ok" : ""}${estimatedFallback ? " estimated" : ""}`} />
              <span>
                {loading && !updatedAt
                  ? "A iniciar"
                  : estimatedFallback
                    ? "A mostrar estimativas"
                    : updatedAt
                      ? `Atualizado ${updatedAt.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}`
                      : "Sem dados reais"}
              </span>
            </div>
          </div>
        </div>

        <label className="station-picker">
          <span>Estação</span>
          <input
            list="stationOptions"
            type="search"
            value={search}
            placeholder="Pesquisar ou escolher estação"
            autoComplete="off"
            onChange={(event) => handleSearchChange(event.target.value)}
          />
          <datalist id="stationOptions">
            {suggestions.map((station) => <option key={station.code} value={station.name}>{station.code}</option>)}
          </datalist>
          <select
            aria-label="Escolher estação"
            value={selectedStation?.code || ""}
            onChange={(event) => {
              const station = network.stations.find((candidate) => candidate.code === event.target.value);
              if (station) selectStation(station);
            }}
          >
            <option value="">Escolher estação</option>
            {network.stations.map((station) => <option key={station.code} value={station.code}>{station.name}</option>)}
          </select>
        </label>
        <button className="nearest-button" type="button" onClick={findNearestStation}>{locationMessage}</button>

        {selectedStation || favoriteStations.length > 0 ? (
          <section className="favorites-card">
            <div className="favorites-heading">
              <span>Favoritos</span>
              {selectedStation ? (
                <button
                  className="favorite-toggle"
                  type="button"
                  aria-label={favorites.includes(selectedStation.code) ? "Remover estação dos favoritos" : "Adicionar estação aos favoritos"}
                  onClick={toggleFavorite}
                >
                  {favorites.includes(selectedStation.code) ? "★" : "☆"}
                </button>
              ) : null}
            </div>
            <div className="favorites-list">
              {favoriteStations.map((station) => (
                <button type="button" key={station.code} onClick={() => selectStation(station)}>{station.name}</button>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <section className={`results${selectedStation ? " visible" : ""}`}>
        {!selectedStation ? null : (
          <>
            <div className="selected">
              <div>
                <p className="selected-lines" aria-label={selectedStation.lines.join(", ")}>
                  {selectedStation.lines.map((line) => (
                    <span className={`selected-line ${network.lineClass[line] || ""}`} key={line}>{line}</span>
                  ))}
                </p>
                <h2>{selectedStation.name}</h2>
              </div>
              <button type="button" disabled={loading} onClick={() => void refresh()}>Atualizar</button>
            </div>

            <StationDetails
              station={selectedStation}
              network={network}
              times={(
                <>
                  {estimatedFallback ? (
                    <div className="notice">
                      {network.id === "porto"
                        ? "O Metro do Porto está a usar horários estimados a partir de dados GTFS."
                        : "Sem dados em tempo real. A mostrar estimativas por horário/intervalo."}
                    </div>
                  ) : null}
                  <DepartureCards groups={groups} station={selectedStation} network={network} />
                </>
              )}
            />
          </>
        )}
      </section>
    </section>
  );
}
