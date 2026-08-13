"use client";

import { useEffect, useState } from "react";
import {
  liveTrainsFromPayload,
  type LiveTrain,
} from "@/app/(metro)/[network]/mapa/lib/live-map";
import type { NetworkConfig } from "@/app/lib/metro/types";

const LIVE_REFRESH_INTERVAL_MS = 10_000;

export function useLiveNetworkMap(
  network: NetworkConfig,
  followedTrainId: string,
  preferredStationCode: string,
) {
  const supportsLiveMap = network.id === "lisbon";
  const [lineFilter, setLineFilter] = useState("all");
  const [trains, setTrains] = useState<LiveTrain[]>([]);
  const [loading, setLoading] = useState(supportsLiveMap);
  const [error, setError] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [selectedTrain, setSelectedTrain] = useState<LiveTrain | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!supportsLiveMap) {
      return;
    }

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => window.clearInterval(timer);
  }, [supportsLiveMap]);

  useEffect(() => {
    if (!supportsLiveMap) {
      return;
    }

    let cancelled = false;

    async function refresh() {
      try {
        const response = await fetch(
          "/api/waiting/ALL",
          { cache: "no-store" },
        );
        const payload: unknown = await response.json();
        if (!response.ok) {
          throw new Error("Tempo real indisponível");
        }
        if (cancelled) {
          return;
        }

        const fetchedAt = Date.now();
        const nextTrains = liveTrainsFromPayload(payload, network, {
          fetchedAt,
          followedTrainId,
          preferredStationCode,
        });
        setTrains(nextTrains);
        setSelectedTrain((currentTrain) => (
          currentTrain
            ? nextTrains.find((train) => train.id === currentTrain.id) ?? null
            : null
        ));
        setError(false);
        setUpdatedAt(new Date(fetchedAt));

        const followedTrain = findFollowedTrain(nextTrains, followedTrainId);
        if (followedTrain) {
          setSelectedTrain(followedTrain);
          setLineFilter(followedTrain.line);
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void refresh();
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void refresh();
      }
    }, LIVE_REFRESH_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [
    followedTrainId,
    network,
    preferredStationCode,
    supportsLiveMap,
  ]);

  return {
    lineFilter,
    setLineFilter,
    trains,
    loading,
    error,
    updatedAt,
    now,
    selectedTrain,
    setSelectedTrain,
  };
}

function findFollowedTrain(
  trains: LiveTrain[],
  followedTrainId: string,
): LiveTrain | null {
  if (!followedTrainId) {
    return null;
  }

  return trains.find((train) => train.id === followedTrainId) ?? null;
}
