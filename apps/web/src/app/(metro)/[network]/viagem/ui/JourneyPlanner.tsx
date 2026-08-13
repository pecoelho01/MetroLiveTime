"use client";

import dynamic from "next/dynamic";
import { useState, type FormEvent } from "react";
import { findStation } from "@/app/(metro)/[network]/viagem/lib/journey-search";
import type {
  DestinationSuggestion,
  JourneyResult,
} from "@/app/(metro)/[network]/viagem/lib/types";
import { useDestinationSuggestions } from "@/app/(metro)/[network]/viagem/hooks/useDestinationSuggestions";
import type { NetworkConfig } from "@/app/lib/metro/types";

const JourneyResults = dynamic(
  () => import("@/app/(metro)/[network]/viagem/ui/JourneyResults")
    .then((module) => module.JourneyResults),
  {
    loading: () => (
      <section className="results visible journey-results-loading">
        A preparar o percurso…
      </section>
    ),
  },
);

export function JourneyPlanner({ network }: { network: NetworkConfig }) {
  const [originInput, setOriginInput] = useState("");
  const [destinationInput, setDestinationInput] = useState("");
  const [selectedDestination, setSelectedDestination] =
    useState<DestinationSuggestion | null>(null);
  const [result, setResult] = useState<JourneyResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { suggestions, clearSuggestions } = useDestinationSuggestions(
    destinationInput,
    selectedDestination,
    network,
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setResult(null);

    const origin = findStation(originInput, network);
    if (!origin || !destinationInput.trim()) {
      setError("Seleciona uma estação de início válida.");
      return;
    }

    setLoading(true);

    try {
      const {
        createJourney,
        resolveDestination,
      } = await import("@/app/(metro)/[network]/viagem/lib/journey-service");
      const destination = await resolveDestination(
        destinationInput,
        selectedDestination,
        network,
      );
      const journey = await createJourney(
        origin,
        destination,
        destinationInput,
        network,
      );

      setOriginInput(origin.name);
      setResult(journey);
    } catch (caughtError) {
      setError(journeyErrorMessage(caughtError));
    } finally {
      setLoading(false);
    }
  }

  function handleDestinationChange(value: string) {
    setDestinationInput(value);
    setSelectedDestination(null);
  }

  function selectDestination(suggestion: DestinationSuggestion) {
    setSelectedDestination(suggestion);
    setDestinationInput(suggestion.label);
    clearSuggestions();
  }

  return (
    <section id="journeyView" className="view active">
      <section className="results visible journey-panel">
        <div className="section-heading">
          <p className="eyebrow">Planeador de viagem</p>
          <h2>Pesquisa a tua viagem</h2>
        </div>

        <form className="journey-form" onSubmit={handleSubmit}>
          <div className="journey-fields">
            <OriginField
              value={originInput}
              onChange={setOriginInput}
              network={network}
            />
            <DestinationField
              value={destinationInput}
              suggestions={suggestions}
              selection={selectedDestination}
              onChange={handleDestinationChange}
              onSelect={selectDestination}
            />
          </div>

          <button
            className="journey-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "A localizar destino…" : "Pesquisar viagem"}
          </button>
        </form>

        <JourneySearchNotes network={network} />
        {error ? (
          <div className="journey-error" role="alert">
            {error}
          </div>
        ) : null}
      </section>

      {result ? <JourneyResults result={result} network={network} /> : null}
    </section>
  );
}

function OriginField({
  value,
  onChange,
  network,
}: {
  value: string;
  onChange: (value: string) => void;
  network: NetworkConfig;
}) {
  return (
    <label className="journey-field">
      <span>Estação de início</span>
      <input
        list="journeyStationOptions"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        required
        placeholder="Estação de partida"
      />
      <datalist id="journeyStationOptions">
        {network.stations.map((station) => (
          <option value={station.name} key={station.code}>
            {station.code}
          </option>
        ))}
      </datalist>
    </label>
  );
}

function DestinationField({
  value,
  suggestions,
  selection,
  onChange,
  onSelect,
}: {
  value: string;
  suggestions: DestinationSuggestion[];
  selection: DestinationSuggestion | null;
  onChange: (value: string) => void;
  onSelect: (suggestion: DestinationSuggestion) => void;
}) {
  return (
    <label className="journey-field">
      <span>Para onde vais?</span>
      <div className="journey-destination-search">
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          required
          placeholder="Local, morada ou ponto de interesse"
          role="combobox"
          aria-autocomplete="list"
          aria-controls="journeyDestinationOptions"
          aria-expanded={suggestions.length > 0}
        />

        {suggestions.length > 0 ? (
          <div
            id="journeyDestinationOptions"
            className="journey-destination-options"
            role="listbox"
          >
            {suggestions.map((suggestion) => (
              <button
                className="journey-destination-option"
                type="button"
                role="option"
                aria-selected={selection?.label === suggestion.label}
                key={`${suggestion.type}-${suggestion.label}`}
                onClick={() => onSelect(suggestion)}
              >
                <strong>{suggestion.label}</strong>
                <span>
                  {suggestion.type === "station"
                    ? "Estação de metro"
                    : "Local"}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </label>
  );
}

function JourneySearchNotes({ network }: { network: NetworkConfig }) {
  const metropolitanArea = network.id === "porto" ? "do Porto" : "de Lisboa";

  return (
    <>
      <p className="journey-location-limit">
        O planeador pesquisa apenas destinos na Área Metropolitana{" "}
        {metropolitanArea}.
      </p>
      <p className="journey-attribution">
        <span>Pesquisa de locais por</span>{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          OpenStreetMap
        </a>
        {" · "}
        <span>Saídas por</span>{" "}
        <a
          href="https://perturbacoes.pt/"
          target="_blank"
          rel="noreferrer"
        >
          Perturbações.pt
        </a>
      </p>
    </>
  );
}

function journeyErrorMessage(error: unknown): string {
  const errorCode = (
    typeof error === "object"
    && error !== null
    && "code" in error
  ) ? error.code : null;

  if (errorCode === "route_not_found") {
    return "Não foi possível encontrar uma ligação entre estas estações.";
  }

  return "Não foi possível encontrar esse destino nesta rede.";
}
