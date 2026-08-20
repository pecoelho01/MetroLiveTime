"use client";

import { useEffect, useState } from "react";
import {
  createDepartureGroups,
  directionSide,
} from "@/app/(metro)/[network]/lib/departures";
import type { JourneySegment } from "@/app/(metro)/[network]/viagem/lib/journey-planner";
import type { JourneyResult } from "@/app/(metro)/[network]/viagem/lib/types";
import type { NetworkConfig } from "@/app/lib/metro/types";

const LIVE_REFRESH_INTERVAL_MS = 10_000;

export function useSegmentLiveWaits(
  result: JourneyResult,
  network: NetworkConfig,
): Record<number, number[]> {
  const [liveWaits, setLiveWaits] = useState<Record<number, number[]>>({});

  useEffect(() => {
    const canUseLiveTimes = (
      !result.fullTransitOnly
      && network.dataMode === "live"
      && result.segments.length > 0
    );
    if (!canUseLiveTimes) {
      // Remove tempos da viagem anterior quando o novo percurso não suporta dados em direto.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLiveWaits({});
      return;
    }

    let cancelled = false;

    async function refreshLiveTimes() {
      const waits = await Promise.all(
        result.segments.map((segment) => getLiveWaits(segment, network)),
      );

      if (!cancelled) {
        setLiveWaits(
          Object.fromEntries(waits.map((values, index) => [index, values])),
        );
      }
    }

    void refreshLiveTimes();
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void refreshLiveTimes();
      }
    }, LIVE_REFRESH_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [network, result]);

  return liveWaits;
}

async function getLiveWaits(
  segment: JourneySegment,
  network: NetworkConfig,
): Promise<number[]> {
  const startCode = segment.codes[0];
  const destinationCode = segment.codes.at(-1) ?? "";
  const startStation = network.stations.find(
    (station) => station.code === startCode,
  );
  if (!startStation) {
    return [];
  }

  try {
    const response = await fetch(
      `/api/waiting/${startStation.code}`,
      { cache: "no-store" },
    );
    const payload: unknown = await response.json();
    if (!response.ok) {
      return [];
    }

    const targetSide = directionSide(
      segment.line,
      startStation.code,
      destinationCode,
      network,
    );

    return createDepartureGroups(payload, startStation, network)
      .flatMap((group) => group.trains)
      .filter((train) => {
        const trainDestination = (
          train.directionDestinationCode || train.destinationCode
        );
        const trainSide = directionSide(
          segment.line,
          startStation.code,
          trainDestination,
          network,
        );

        return (
          train.source === "live"
          && train.line === segment.line
          && trainSide === targetSide
          && train.seconds != null
        );
      })
      .map((train) => train.seconds as number)
      .sort((left, right) => left - right)
      .slice(0, 3);
  } catch {
    return [];
  }
}
