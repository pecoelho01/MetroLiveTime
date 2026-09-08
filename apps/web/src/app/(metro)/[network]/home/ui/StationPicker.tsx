"use client";

import { useState } from "react";
import type { DeparturesViewState } from "@/app/(metro)/[network]/home/lib/types";
import { getLineDisruptionDescription } from "@/app/(metro)/[network]/home/lib/line-disruptions";
import type { LineStatus } from "@/app/(metro)/[network]/lib/status-utils";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";
import type { FavoriteGroup } from "@/app/(metro)/[network]/home/lib/favorite-groups";
import type { FavoriteDepartureState } from "@/app/(metro)/[network]/home/hooks/useFavoriteDepartures";
import { formatWait, type DepartureGroup } from "@/app/(metro)/[network]/lib/departures";

export function StationPicker({
  network,
  selectedStation,
  search,
  suggestions,
  locationMessage,
  departures,
  lineDisruptions,
  favoriteStations,
  favoriteGroups,
  ungroupedStationCodes,
  favoriteDepartures,
  isFavorite,
  onSearchChange,
  onSearchSubmit,
  onSelectCode,
  onSelectStation,
  onFindNearest,
  onToggleFavorite,
  onAddGroup,
  onAddGroupAndSave,
  onSaveStation,
  onToggleUngroupedStation,
  onRenameGroup,
  onRemoveGroup,
  onToggleGroupStation,
}: {
  network: NetworkConfig;
  selectedStation: Station | null;
  search: string;
  suggestions: Station[];
  locationMessage: string;
  departures: DeparturesViewState;
  lineDisruptions: LineStatus[];
  favoriteStations: Station[];
  favoriteGroups: FavoriteGroup[];
  ungroupedStationCodes: string[];
  favoriteDepartures: Record<string, FavoriteDepartureState>;
  isFavorite: (station: Station) => boolean;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (value: string) => void;
  onSelectCode: (code: string) => void;
  onSelectStation: (station: Station) => void;
  onFindNearest: () => void;
  onToggleFavorite: (station: Station) => void;
  onAddGroup: (name: string, station?: Station) => string | null;
  onAddGroupAndSave: (name: string, station: Station, direction?: string) => string | null;
  onSaveStation: (station: Station, groupId: string | null, direction?: string) => void;
  onToggleUngroupedStation: (station: Station) => void;
  onRenameGroup: (groupId: string, name: string) => void;
  onRemoveGroup: (groupId: string) => void;
  onToggleGroupStation: (groupId: string, station: Station) => void;
}) {
  return (
    <div className="picker">
      <StationHeader network={network} departures={departures} />

      <LineDisruptionWarning
        network={network}
        disruptions={lineDisruptions}
      />

      <div className="station-picker">
        <h2 className="station-picker__title">Pesquisar outra estação</h2>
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
        groups={favoriteGroups}
        ungroupedStationCodes={ungroupedStationCodes}
        departureStates={favoriteDepartures}
        onAddGroup={onAddGroup}
        onAddGroupAndSave={onAddGroupAndSave}
        onSaveStation={onSaveStation}
        onToggleUngroupedStation={onToggleUngroupedStation}
        onRenameGroup={onRenameGroup}
        onRemoveGroup={onRemoveGroup}
        onToggleGroupStation={onToggleGroupStation}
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
  groups,
  ungroupedStationCodes,
  departureStates,
  onAddGroup,
  onAddGroupAndSave,
  onSaveStation,
  onToggleUngroupedStation,
  onRenameGroup,
  onRemoveGroup,
  onToggleGroupStation,
}: {
  network: NetworkConfig;
  selectedStation: Station | null;
  favoriteStations: Station[];
  isFavorite: (station: Station) => boolean;
  onSelect: (station: Station) => void;
  onToggle: (station: Station) => void;
  groups: FavoriteGroup[];
  departureStates: Record<string, FavoriteDepartureState>;
  onAddGroup: (name: string, station?: Station) => string | null;
  onAddGroupAndSave: (name: string, station: Station, direction?: string) => string | null;
  onSaveStation: (station: Station, groupId: string | null, direction?: string) => void;
  onRenameGroup: (groupId: string, name: string) => void;
  onRemoveGroup: (groupId: string) => void;
  onToggleGroupStation: (groupId: string, station: Station) => void;
  onToggleUngroupedStation: (station: Station) => void;
  ungroupedStationCodes: string[];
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
        {selectedStation ? <SaveStationMenu station={selectedStation}
          isFavorite={selectedIsFavorite} groups={groups} onToggle={onToggle}
          onSave={onSaveStation}
          departureGroups={selectedStation ? departureStates[selectedStation.code]?.groups || [] : []}
          onAddGroupAndSave={onAddGroupAndSave} /> : null}
      </div>
      {groups.map((group) => (
        <FavoriteGroupCard key={group.id} group={group} network={network}
          selectedStation={selectedStation} departureStates={departureStates}
          onSelect={onSelect} onRename={onRenameGroup} onRemove={onRemoveGroup}
          onToggleStation={onToggleGroupStation} />
      ))}
      {ungroupedStationCodes.length > 0 ? (
        <FavoriteGroupCard group={{ id: "ungrouped", name: "Só favoritas", stationCodes: ungroupedStationCodes }}
          network={network} selectedStation={selectedStation} departureStates={departureStates}
          onSelect={onSelect} onRename={() => undefined} onRemove={() => undefined}
          onToggleStation={(_, station) => onToggleUngroupedStation(station)} />
      ) : null}
      <form className="favorite-group-form" onSubmit={(event) => {
        event.preventDefault();
        const input = event.currentTarget.elements.namedItem("group-name");
        if (input instanceof HTMLInputElement) { onAddGroup(input.value); input.value = ""; }
      }}>
        <input name="group-name" placeholder="Novo grupo" aria-label="Nome do novo grupo" />
        <button type="submit">Criar grupo</button>
      </form>
    </section>
  );
}

function FavoriteGroupCard({ group, network, selectedStation, departureStates, onSelect, onRename, onRemove, onToggleStation }: {
  group: FavoriteGroup; network: NetworkConfig; selectedStation: Station | null;
  departureStates: Record<string, FavoriteDepartureState>; onSelect: (station: Station) => void;
  onRename: (id: string, name: string) => void; onRemove: (id: string) => void;
  onToggleStation: (id: string, station: Station) => void;
}) {
  const stations = group.stationCodes.flatMap((code) => {
    const station = network.stations.find((candidate) => candidate.code === code);
    return station ? [station] : [];
  });
  return <div className="favorite-group">
    <div className="favorite-group__heading"><strong>{group.name}</strong><span>
      <button type="button" onClick={() => { const name = window.prompt("Nome do grupo", group.name); if (name) onRename(group.id, name); }}>Editar</button>
      <button type="button" onClick={() => onRemove(group.id)}>Eliminar</button>
    </span></div>
    <div className="favorites-list">{stations.map((station) => {
      const state = departureStates[station.code];
      const directionTimes = state?.groups
        .filter((departureGroup) => !group.stationDirections?.[station.code]
          || directionKey(departureGroup) === group.stationDirections?.[station.code])
        .slice(0, 3)
        .map((departureGroup) => ({
          destination: departureGroup.destination,
          line: departureGroup.line,
          wait: departureGroup.trains[0] ? formatWait(departureGroup.trains[0]) : "–",
        })) || [];
      return <div className="favorite-station-row" key={station.code}>
        <button className={`favorite-item${selectedStation?.code === station.code ? " active" : ""}`} type="button" onClick={() => onSelect(station)}>
          <span className="favorite-item__name">{station.name}</span>
        </button>
        <span className={`favorite-times${state?.estimatedFallback ? " estimated" : ""}`} aria-label={state?.estimatedFallback ? "Tempos estimados" : "Tempos em tempo real"}>
          <span className="favorite-times__label">{state?.estimatedFallback ? "Estimado" : "Tempo real"}</span>
          <span className="favorite-times__values">
            {state?.loading ? "…" : directionTimes.length ? directionTimes.map((direction) => (
              <span className="favorite-direction-time" key={`${direction.line}-${direction.destination}`}>
                <span className={`favorite-direction-time__line ${network.lineClass[direction.line] || ""}`} aria-hidden="true" />
                <span className="favorite-direction-time__destination">{direction.destination}</span>
                <strong>{direction.wait}</strong>
              </span>
            )) : "Sem tempos"}
          </span>
        </span>
        <button className="favorite-remove-station" type="button" aria-label={`Remover ${station.name} do grupo`} onClick={() => onToggleStation(group.id, station)}>×</button>
      </div>;
    })}</div>
    {selectedStation && !group.stationCodes.includes(selectedStation.code) ? (
      <button className="favorite-group-add" type="button" onClick={() => onToggleStation(group.id, selectedStation)}>
        + Adicionar estação atual
      </button>
    ) : null}
  </div>;
}

export function SaveStationMenu({ station, isFavorite, groups, onToggle, onSave, departureGroups, onAddGroupAndSave }: {
  station: Station;
  isFavorite: boolean;
  groups: FavoriteGroup[];
  onToggle: (station: Station) => void;
  onSave: (station: Station, groupId: string | null, direction?: string) => void;
  departureGroups: DepartureGroup[];
  onAddGroupAndSave: (name: string, station: Station, direction?: string) => string | null;
}) {
  const [open, setOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [selectedDirectionKey, setSelectedDirectionKey] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  if (isFavorite) {
    return <button className="favorite-toggle" type="button" aria-label="Remover estação dos favoritos" onClick={() => onToggle(station)}>★</button>;
  }
  return <div className="favorite-save-menu">
    <button className="station-favorite-toggle" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
      <span aria-hidden="true">☆</span> Guardar
    </button>
    {open ? <div className="favorite-save-popup" role="dialog" aria-label="Guardar estação">
      <strong>Guardar estação</strong>
      <label className="favorite-save-label" htmlFor="favorite-direction-choice">Sentido</label>
      <select className="favorite-save-select" id="favorite-direction-choice" value={selectedDirectionKey || directionKey(departureGroups[0])} onChange={(event) => setSelectedDirectionKey(event.target.value)}>
        {departureGroups.map((group) => <option value={directionKey(group)} key={directionKey(group)}>{group.destination}</option>)}
      </select>
      <div className="favorite-save-standalone">
        <button type="button" onClick={() => { onSave(station, null, selectedDirectionKey || directionKey(departureGroups[0])); setOpen(false); }}>Só como favorita</button>
      </div>
      {groups.length > 0 ? (
        <div className="favorite-save-group-choice">
          <label className="favorite-save-label" htmlFor="favorite-group-choice">Guardar num Grupo</label>
          <select className="favorite-save-select" id="favorite-group-choice" value={selectedGroupId} onChange={(event) => setSelectedGroupId(event.target.value)}>
            <option value="">Escolher grupo</option>
            {groups.map((group) => <option value={group.id} key={group.id}>{group.name}</option>)}
          </select>
          <button type="button" disabled={!selectedGroupId} onClick={() => { onSave(station, selectedGroupId, selectedDirectionKey || directionKey(departureGroups[0])); setOpen(false); }}>Guardar no grupo</button>
        </div>
      ) : null}
      <form onSubmit={(event) => {
        event.preventDefault();
        onAddGroupAndSave(newGroupName, station, selectedDirectionKey || directionKey(departureGroups[0]));
        setNewGroupName("");
        setOpen(false);
      }}>
        <input name="new-group" value={newGroupName} onChange={(event) => setNewGroupName(event.target.value)} placeholder="Novo grupo" aria-label="Nome do novo grupo" />
        <button type="submit">Criar e guardar</button>
      </form>
    </div> : null}
  </div>;
}

function directionKey(group: DepartureGroup | undefined): string {
  return group ? `${group.line}-${group.destination}` : "";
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
