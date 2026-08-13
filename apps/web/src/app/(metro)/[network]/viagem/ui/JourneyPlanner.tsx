"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  findStation,
  resolvePlacePrediction,
} from "@/app/(metro)/[network]/viagem/lib/journey-search";
import type {
  DestinationSuggestion,
  JourneyResult,
  ResolvedDestinationSuggestion,
} from "@/app/(metro)/[network]/viagem/lib/types";
import { useDestinationSuggestions } from "@/app/(metro)/[network]/viagem/hooks/useDestinationSuggestions";
import type { DestinationSearchStatus } from "@/app/(metro)/[network]/viagem/hooks/useDestinationSuggestions";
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
  const [resolvingDestination, setResolvingDestination] = useState(false);
  const [sessionToken, setSessionToken] = useState("");
  const destinationConfirmation = useRef({ inProgress: false });
  const { suggestions, status, clearSuggestions } = useDestinationSuggestions(
    destinationInput,
    selectedDestination,
    network,
    sessionToken,
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!destinationInput.trim()) {
      setError("Indica o local, morada ou ponto de interesse para onde vais.");
      return;
    }

    const origin = findStation(originInput, network);
    if (!origin) {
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
    setSessionToken((currentToken) => destinationSessionToken(
      currentToken,
      value,
    ));
    setDestinationInput(value);
    setSelectedDestination(null);
    setError("");
  }

  async function selectDestination(suggestion: DestinationSuggestion) {
    if (destinationConfirmation.current.inProgress) {
      return;
    }

    setError("");

    if (suggestion.coordinates) {
      clearSuggestions();
      setSelectedDestination(suggestion);
      setDestinationInput(suggestion.label);
      setSessionToken("");
      return;
    }

    if (!sessionToken) {
      setError("Não foi possível confirmar esse destino. Tenta pesquisá-lo novamente.");
      return;
    }

    setResolvingDestination(true);
    try {
      await confirmRemoteDestination(
        suggestion,
        sessionToken,
        network,
        destinationConfirmation.current,
        (resolvedDestination) => {
          clearSuggestions();
          setSelectedDestination(resolvedDestination);
          setDestinationInput(resolvedDestination.label);
          setSessionToken("");
        },
      );
    } catch {
      setError("Não foi possível confirmar esse destino. Tenta novamente.");
    } finally {
      setResolvingDestination(false);
    }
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
              status={status}
              resolving={resolvingDestination}
              onChange={handleDestinationChange}
              onSelect={selectDestination}
              onDismiss={clearSuggestions}
            />
          </div>

          <button
            className="journey-submit"
            type="submit"
            disabled={loading || resolvingDestination}
          >
            {loading
              ? "A calcular viagem…"
              : resolvingDestination
                ? "A confirmar destino…"
                : "Pesquisar viagem"}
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

export async function confirmRemoteDestination(
  suggestion: DestinationSuggestion,
  sessionToken: string,
  network: NetworkConfig,
  confirmation: DestinationConfirmation,
  onConfirmed: (destination: ResolvedDestinationSuggestion) => void,
) {
  if (confirmation.inProgress) {
    return;
  }

  confirmation.inProgress = true;
  try {
    const resolvedDestination = await resolvePlacePrediction(
      suggestion,
      sessionToken,
      network,
    );
    onConfirmed(resolvedDestination);
  } finally {
    confirmation.inProgress = false;
  }
}

export interface DestinationConfirmation {
  inProgress: boolean;
}

export function destinationSessionToken(
  currentToken: string,
  destinationInput: string,
  createToken: () => string = () => crypto.randomUUID(),
): string {
  if (!destinationInput.trim()) {
    return "";
  }
  return currentToken || createToken();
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
  status,
  resolving,
  onChange,
  onSelect,
  onDismiss,
}: {
  value: string;
  suggestions: DestinationSuggestion[];
  selection: DestinationSuggestion | null;
  status: DestinationSearchStatus;
  resolving: boolean;
  onChange: (value: string) => void;
  onSelect: (suggestion: DestinationSuggestion) => Promise<void>;
  onDismiss: () => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSuggestionIndex = suggestions.length > 0
    ? Math.min(activeIndex, suggestions.length - 1)
    : -1;
  const showSearchPanel = !selection && Boolean(value.trim()) && (
    suggestions.length > 0
    || status !== "idle"
  );
  const hasGoogleSuggestions = suggestions.some(
    (suggestion) => suggestion.source === "google",
  );

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onDismiss();
      return;
    }
    if (suggestions.length === 0) {
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((currentIndex) => (
        (currentIndex + 1) % suggestions.length
      ));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((currentIndex) => (
        (currentIndex - 1 + suggestions.length) % suggestions.length
      ));
      return;
    }
    if (event.key === "Enter" && showSearchPanel) {
      event.preventDefault();
      void onSelect(suggestions[activeSuggestionIndex]);
    }
  }

  return (
    <div className="journey-field">
      <label htmlFor="journeyDestination">Para onde vais?</label>
      <div className="journey-destination-search">
        <input
          id="journeyDestination"
          type="search"
          value={value}
          onChange={(event) => {
            setActiveIndex(0);
            onChange(event.target.value);
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          disabled={resolving}
          required
          placeholder="Local, morada ou ponto de interesse"
          role="combobox"
          aria-autocomplete="list"
          aria-controls="journeyDestinationOptions"
          aria-expanded={showSearchPanel}
          aria-activedescendant={activeSuggestionIndex >= 0
            ? `journeyDestinationOption-${activeSuggestionIndex}`
            : undefined}
          aria-busy={status === "loading" || resolving}
        />

        {showSearchPanel ? (
          <div
            id="journeyDestinationOptions"
            className="journey-destination-options"
            role="listbox"
            aria-label="Sugestões de destino"
          >
            {suggestions.map((suggestion, index) => (
              <button
                id={`journeyDestinationOption-${index}`}
                className={`journey-destination-option${
                  index === activeSuggestionIndex ? " active" : ""
                }`}
                type="button"
                role="option"
                aria-selected={index === activeSuggestionIndex}
                disabled={resolving}
                key={`${suggestion.source}-${suggestion.placeId || suggestion.stationCode}`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => void onSelect(suggestion)}
              >
                <DestinationIcon type={suggestion.type} />
                <span className="journey-destination-option__copy">
                  <strong>{suggestion.label}</strong>
                  <small>{suggestion.secondaryLabel}</small>
                  <span>{placeTypeLabel(suggestion.placeType)}</span>
                </span>
              </button>
            ))}

            <DestinationSearchMessage status={status} />
            {hasGoogleSuggestions ? (
              <div className="journey-google-attribution">
                Resultados fornecidos por <strong>Google Maps</strong>
              </div>
            ) : null}
          </div>
        ) : null}

        {selection ? (
          <div className="journey-selected-destination" role="status">
            <DestinationIcon type={selection.type} />
            <span>
              <strong>{placeTypeLabel(selection.placeType)}</strong>
              <small>{selection.secondaryLabel}</small>
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DestinationSearchMessage({
  status,
}: {
  status: DestinationSearchStatus;
}) {
  const messages: Partial<Record<DestinationSearchStatus, string>> = {
    "too-short": "Escreve pelo menos 3 caracteres para procurar locais.",
    loading: "A procurar locais…",
    empty: "Nenhum destino encontrado nesta área.",
    "not-configured": "A pesquisa de locais ainda não está configurada. As estações continuam disponíveis.",
    "rate-limited": "Foram feitas muitas pesquisas. Tenta novamente dentro de instantes.",
    unavailable: "A pesquisa de locais está temporariamente indisponível. As estações continuam disponíveis.",
  };
  const message = messages[status];

  return message ? (
    <div className={`journey-destination-status ${status}`} role="status">
      {message}
    </div>
  ) : null;
}

function DestinationIcon({ type }: { type: DestinationSuggestion["type"] }) {
  return (
    <span className="journey-destination-option__icon" aria-hidden="true">
      {type === "station" ? "M" : "●"}
    </span>
  );
}

function placeTypeLabel(placeType: string): string {
  const labels: Record<string, string> = {
    airport: "Aeroporto",
    bus_station: "Terminal rodoviário",
    hospital: "Hospital",
    lodging: "Alojamento",
    restaurant: "Restaurante",
    school: "Escola",
    shopping_mall: "Centro comercial",
    subway_station: "Estação de metro",
    train_station: "Estação ferroviária",
    transit_station: "Interface de transportes",
    university: "Universidade",
  };

  return labels[placeType] || "Local";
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
          href="https://maps.google.com/"
          target="_blank"
          rel="noreferrer"
        >
          Google Maps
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
        {" · "}
        <Link href="/privacidade">Privacidade</Link>
        {" · "}
        <Link href="/termos">Termos</Link>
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

  if (errorCode === "destination_not_selected") {
    return "Seleciona um destino da lista de sugestões antes de pesquisar a viagem.";
  }

  return "Não foi possível encontrar esse destino nesta rede.";
}
