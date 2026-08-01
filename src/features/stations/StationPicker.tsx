import Link from "next/link";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import type { DeparturesViewState } from "@/features/stations/types";
import type { NetworkConfig, Station } from "@/networks/types";

export function StationPicker({
  network,
  selectedStation,
  search,
  suggestions,
  locationMessage,
  departures,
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

      <label className="station-picker">
        <span>Estação</span>
        <input
          list="stationOptions"
          type="search"
          value={search}
          placeholder="Pesquisar ou escolher estação"
          autoComplete="off"
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onSearchSubmit(search);
            }
          }}
        />
        <datalist id="stationOptions">
          {suggestions.map((station) => (
            <option key={station.code} value={station.name}>
              {station.code}
            </option>
          ))}
        </datalist>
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
      </label>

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
        <ThemeToggle />
        <Link className="switch-button" href="/">
          Mudar metro
        </Link>
        <div className="refresh">
          <span className={dotClasses} />
          <span>{statusLabel}</span>
        </div>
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

function departureStatusLabel(departures: DeparturesViewState): string {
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

  return "Sem dados reais";
}
