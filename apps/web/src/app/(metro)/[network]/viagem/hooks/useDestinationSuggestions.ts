"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  createStationSuggestion,
  PlaceSearchError,
  searchPlacePredictions,
} from "@/app/(metro)/[network]/viagem/lib/journey-search";
import type { DestinationSuggestion } from "@/app/(metro)/[network]/viagem/lib/types";
import { normalizeText } from "@/app/lib/text";
import type { NetworkConfig } from "@/app/lib/metro/types";

const MINIMUM_LOCAL_QUERY_LENGTH = 2;
const MINIMUM_REMOTE_QUERY_LENGTH = 3;
const REMOTE_SEARCH_DELAY_MS = 450;

export type DestinationSearchStatus =
  | "idle"
  | "too-short"
  | "loading"
  | "results"
  | "empty"
  | "not-configured"
  | "rate-limited"
  | "unavailable";

export interface DestinationSearchRequest {
  controller: AbortController;
  timer: number | null;
}

export function useDestinationSuggestions(
  input: string,
  selection: DestinationSuggestion | null,
  network: NetworkConfig,
  sessionToken: string,
) {
  const [suggestions, setSuggestions] = useState<DestinationSuggestion[]>([]);
  const [status, setStatus] = useState<DestinationSearchStatus>("idle");
  const activeSearch = useRef<DestinationSearchRequest | null>(null);

  const localSuggestions = useMemo(
    () => findLocalSuggestions(input, network),
    [input, network],
  );

  useEffect(() => {
    const query = input.trim();
    const selectedCurrentValue = selection?.label === query;
    // Repõe imediatamente as sugestões locais antes de iniciar a pesquisa remota.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSuggestions(localSuggestions);

    if (!query) {
      setStatus("idle");
      return;
    }
    if (selectedCurrentValue) {
      setStatus("idle");
      return;
    }
    if (query.length < MINIMUM_REMOTE_QUERY_LENGTH) {
      setStatus(localSuggestions.length > 0 ? "results" : "too-short");
      return;
    }
    if (!sessionToken) {
      setStatus("loading");
      return;
    }

    const controller = new AbortController();
    setStatus("loading");
    const searchRequest: DestinationSearchRequest = {
      controller,
      timer: null,
    };
    searchRequest.timer = window.setTimeout(async () => {
      searchRequest.timer = null;
      try {
        const remoteSuggestions = await searchPlacePredictions(
          query,
          network,
          sessionToken,
          controller.signal,
        );
        const combinedSuggestions = mergeSuggestions(
          localSuggestions,
          remoteSuggestions,
        );

        if (controller.signal.aborted) {
          return;
        }
        setSuggestions(combinedSuggestions);
        setStatus(combinedSuggestions.length > 0 ? "results" : "empty");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setStatus(searchErrorStatus(error));
      }
    }, REMOTE_SEARCH_DELAY_MS);
    activeSearch.current = searchRequest;

    return () => {
      cancelDestinationSearch(searchRequest);
      if (activeSearch.current === searchRequest) {
        activeSearch.current = null;
      }
    };
  }, [input, localSuggestions, network, selection?.label, sessionToken]);

  return {
    suggestions,
    status,
    clearSuggestions: () => {
      cancelDestinationSearch(activeSearch.current);
      activeSearch.current = null;
      setSuggestions([]);
      setStatus("idle");
    },
  };
}

export function cancelDestinationSearch(
  searchRequest: DestinationSearchRequest | null,
) {
  if (!searchRequest) {
    return;
  }
  if (searchRequest.timer !== null) {
    window.clearTimeout(searchRequest.timer);
    searchRequest.timer = null;
  }
  searchRequest.controller.abort();
}

export function mergeSuggestions(
  localSuggestions: DestinationSuggestion[],
  remoteSuggestions: DestinationSuggestion[],
): DestinationSuggestion[] {
  const localNames = new Set(
    localSuggestions.map((suggestion) => normalizeText(suggestion.name)),
  );
  const uniqueRemoteSuggestions = remoteSuggestions.filter(
    (suggestion) => !localNames.has(normalizeText(suggestion.name)),
  );

  return [...localSuggestions, ...uniqueRemoteSuggestions].slice(0, 6);
}

function findLocalSuggestions(
  input: string,
  network: NetworkConfig,
): DestinationSuggestion[] {
  const query = normalizeText(input);
  if (query.length < MINIMUM_LOCAL_QUERY_LENGTH) {
    return [];
  }

  return network.stations
    .filter((station) => (
      normalizeText(`${station.name} ${station.code}`).includes(query)
    ))
    .flatMap((station) => {
      const suggestion = createStationSuggestion(station, network);
      return suggestion ? [suggestion] : [];
    })
    .slice(0, 5);
}

function searchErrorStatus(error: unknown): DestinationSearchStatus {
  if (!(error instanceof PlaceSearchError)) {
    return "unavailable";
  }
  if (error.code === "places_not_configured") {
    return "not-configured";
  }
  if (error.code === "places_rate_limited") {
    return "rate-limited";
  }
  return "unavailable";
}
