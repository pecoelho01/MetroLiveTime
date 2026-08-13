"use client";

import { useEffect, useMemo, useState } from "react";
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

export function useDestinationSuggestions(
  input: string,
  selection: DestinationSuggestion | null,
  network: NetworkConfig,
  sessionToken: string,
) {
  const [suggestions, setSuggestions] = useState<DestinationSuggestion[]>([]);
  const [status, setStatus] = useState<DestinationSearchStatus>("idle");

  const localSuggestions = useMemo(
    () => findLocalSuggestions(input, network),
    [input, network],
  );

  useEffect(() => {
    const query = input.trim();
    const selectedCurrentValue = selection?.label === query;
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
    const timer = window.setTimeout(async () => {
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

        setSuggestions(combinedSuggestions);
        setStatus(combinedSuggestions.length > 0 ? "results" : "empty");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setStatus(searchErrorStatus(error));
      }
    }, REMOTE_SEARCH_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [input, localSuggestions, network, selection?.label, sessionToken]);

  return {
    suggestions,
    status,
    clearSuggestions: () => {
      setSuggestions([]);
      setStatus("idle");
    },
  };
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
