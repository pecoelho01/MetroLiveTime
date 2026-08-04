"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createStationSuggestion,
  searchPlaces,
} from "@/app/(metro)/[network]/viagem/lib/journey-search";
import type { DestinationSuggestion } from "@/app/(metro)/[network]/viagem/lib/types";
import { normalizeText } from "@/app/lib/text";
import type { NetworkConfig } from "@/app/lib/metro/types";

const MINIMUM_LOCAL_QUERY_LENGTH = 2;
const MINIMUM_REMOTE_QUERY_LENGTH = 3;
const REMOTE_SEARCH_DELAY_MS = 350;

export function useDestinationSuggestions(
  input: string,
  selection: DestinationSuggestion | null,
  network: NetworkConfig,
) {
  const [suggestions, setSuggestions] = useState<DestinationSuggestion[]>([]);

  const localSuggestions = useMemo(
    () => findLocalSuggestions(input, network),
    [input, network],
  );

  useEffect(() => {
    setSuggestions(localSuggestions);

    const query = input.trim();
    const selectedCurrentValue = selection?.label === query;
    if (query.length < MINIMUM_REMOTE_QUERY_LENGTH || selectedCurrentValue) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const remoteSuggestions = await searchPlaces(
          query,
          network,
          controller.signal,
        );
        const localNames = new Set(
          localSuggestions.map((suggestion) => normalizeText(suggestion.name)),
        );
        const newRemoteSuggestions = remoteSuggestions.filter(
          (suggestion) => !localNames.has(normalizeText(suggestion.name)),
        );

        setSuggestions(
          [...localSuggestions, ...newRemoteSuggestions].slice(0, 6),
        );
      } catch {
        // As sugestões locais continuam disponíveis se a pesquisa remota falhar.
      }
    }, REMOTE_SEARCH_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [input, localSuggestions, network, selection?.label]);

  return {
    suggestions,
    clearSuggestions: () => setSuggestions([]),
  };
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
