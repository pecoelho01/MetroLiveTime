import Link from "next/link";
import type { DeparturesViewState } from "@/app/(metro)/[network]/home/lib/types";
import { getLineDisruptionDescription } from "@/app/(metro)/[network]/home/lib/line-disruptions";
import type { LineStatus } from "@/app/(metro)/[network]/lib/status-utils";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

export function StationPicker({
  network,
  selectedStation,
  search,
  suggestions,
  locationMessage,
  departures,
  lineDisruptions,
  favoriteStations,
  isFavorite,
  onSearchChange,
  onSearchSubmit,
  onSelectCode,
  onSelectStation,
  onFindNearest,
  onToggleFavorite,
}: {
  network: NetworkConfig;
  selectedStation: Station | null;
  search: string;
  suggestions: Station[];
  locationMessage: string;
  departures: DeparturesViewState;
  lineDisruptions: LineStatus[];
  favoriteStations: Station[];
  isFavorite: (station: Station) => boolean;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (value: string) => void;
  onSelectCode: (code: string) => void;
  onSelectStation: (station: Station) => void;
  onFindNearest: () => void;
  onToggleFavorite: (station: Station) => void;
}) {
  return (
    <div className="picker">
      <StationHeader network={network} departures={departures} />

      <LineDisruptionWarning
        network={network}
        disruptions={lineDisruptions}
      />

      <div className="station-picker">
        <label htmlFor="station-search">Estação</label>
        <input
          id="station-search"
          type="search"
          value={search}
          placeholder="Pesquisar ou escolher estação"
          autoComplete="off"
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onSearchSubmit(event.currentTarget.value);
            }
          }}
        />
        {suggestions.length > 0 ? (
          <ul id="station-suggestions" className="station-suggestions">
            {suggestions.map((station) => (
              <li key={station.code}>
                <button
                  type="button"
                  onClick={() => onSelectStation(station)}
                >
                  <span>{station.name}</span>
                  <span>{station.code}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <select
          aria-label="Escolher estação"
          value={selectedStation?.code || ""}
          onChange={(event) => onSelectCode(event.target.value)}
        >
          <option value="">Escolher estação</option>
          {network.stations.map((station) => (
            <option key={station.code} value={station.code}>
              {station.name}
            </option>
          ))}
        </select>
      </div>

      <button
        className="nearest-button"
        type="button"
        onClick={onFindNearest}
      >
        {locationMessage}
      </button>

      <FavoritesCard
        network={network}
        selectedStation={selectedStation}
        favoriteStations={favoriteStations}
        isFavorite={isFavorite}
        onSelect={onSelectStation}
        onToggle={onToggleFavorite}
      />
    </div>
  );
}

function LineDisruptionWarning({
  network,
  disruptions,
}: {
  network: NetworkConfig;
  disruptions: LineStatus[];
}) {
  if (disruptions.length === 0) {
    return null;
  }

  return (
    <aside className="line-disruption-warning" role="status">
      <div className="line-disruption-warning__heading">
        <span className="line-disruption-warning__icon" aria-hidden="true">!</span>
        <div>
          <p className="eyebrow">Aviso de circulação</p>
          <h2>Há perturbações na rede</h2>
        </div>
      </div>
      <ul className="line-disruption-warning__lines">
        {disruptions.map(({ line, value }) => (
          <li key={line}>
            <span className={`selected-line ${network.lineClass[line] || ""}`} />
            <span>
              <strong>Linha {line}</strong>
              <span>{getLineDisruptionDescription(value)}</span>
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function StationHeader({
  network,
  departures,
}: {
  network: NetworkConfig;
  departures: DeparturesViewState;
}) {
  const statusLabel = departureStatusLabel(departures);
  const dotClasses = [
    "dot",
    departures.updatedAt ? "ok" : "",
    departures.estimatedFallback ? "estimated" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className="topbar">
      <div>
        <p className="eyebrow">{network.label}</p>
        <h1>Próximos metros</h1>
      </div>
      <div className="top-actions">
        <Link className="switch-button" href="/">
          Mudar metro
        </Link>
        {statusLabel ? (
          <div className="refresh">
            <span className={dotClasses} />
            <span>{statusLabel}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function FavoritesCard({
  network,
  selectedStation,
  favoriteStations,
  isFavorite,
  onSelect,
  onToggle,
}: {
  network: NetworkConfig;
  selectedStation: Station | null;
  favoriteStations: Station[];
  isFavorite: (station: Station) => boolean;
  onSelect: (station: Station) => void;
  onToggle: (station: Station) => void;
}) {
  if (!selectedStation && favoriteStations.length === 0) {
    return null;
  }

  const selectedIsFavorite = selectedStation
    ? isFavorite(selectedStation)
    : false;

  return (
    <section className="favorites-card">
      <div className="favorites-heading">
        <span>Favoritos</span>
        {selectedStation ? (
          <button
            className="favorite-toggle"
            type="button"
            aria-label={selectedIsFavorite
              ? "Remover estação dos favoritos"
              : "Adicionar estação aos favoritos"}
            onClick={() => onToggle(selectedStation)}
          >
            {selectedIsFavorite ? "★" : "☆"}
          </button>
        ) : null}
      </div>
      <div className="favorites-list">
        {favoriteStations.map((station) => {
          const stationIsSelected = selectedStation?.code === station.code;

          return (
            <button
              className={`favorite-item${stationIsSelected ? " active" : ""}`}
              type="button"
              key={station.code}
              onClick={() => onSelect(station)}
            >
              <span className="favorite-item__name">{station.name}</span>
              <span
                className="favorite-line-strip"
                aria-label={station.lines.join(" + ")}
              >
                {station.lines.map((line) => (
                  <span
                    className={`favorite-line-segment ${network.lineClass[line] || ""}`}
                    title={line}
                    key={line}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function departureStatusLabel(
  departures: DeparturesViewState,
): string | null {
  if (departures.loading && !departures.updatedAt) {
    return "A iniciar";
  }
  if (departures.estimatedFallback) {
    return "A mostrar estimativas";
  }
  if (departures.updatedAt) {
    const time = departures.updatedAt.toLocaleTimeString("pt-PT", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `Atualizado ${time}`;
  }

  return null;
}
