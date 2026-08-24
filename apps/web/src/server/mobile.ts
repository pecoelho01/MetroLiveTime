import {
  createDepartureGroups,
  formatWait,
  type DepartureGroup,
} from "@/app/(metro)/[network]/lib/departures";
import {
  classifyLineStatus,
  formatLineReason,
  formatLineStatus,
  parseLisbonStatus,
} from "@/app/(metro)/[network]/lib/status-utils";
import { getNetworkById } from "@/app/lib/metro/config";
import type { NetworkConfig, Station } from "@/app/lib/metro/types";

const networkIds = ["lisbon", "porto"] as const;

export function getPublicNetworkCatalog() {
  return networkIds.map((networkId) => {
    const network = getNetworkById(networkId);

    return {
      id: network.id,
      slug: network.slug,
      label: network.label,
      shortLabel: network.shortLabel,
      dataMode: network.dataMode,
      statusLines: network.statusLines,
      stations: network.stations.map((station) => ({
        code: station.code,
        name: station.name,
        lines: station.lines,
      })),
    };
  });
}

export function getStationByCode(
  network: NetworkConfig,
  requestedCode: string,
): Station | null {
  const stationCode = requestedCode.trim().toUpperCase();
  return network.stations.find((station) => station.code.toUpperCase() === stationCode) ?? null;
}

export function createMobileDepartureGroups(
  payload: unknown,
  station: Station,
  network: NetworkConfig,
  now = new Date(),
) {
  return createDepartureGroups(payload, station, network, now).map(sanitizeDepartureGroup);
}

function sanitizeDepartureGroup(group: DepartureGroup) {
  return {
    line: group.line,
    destination: group.destination,
    source: group.source,
    trains: group.trains.map((departure) => ({
      wait: formatWait(departure),
      seconds: departure.seconds,
      minutes: departure.minutes,
      time: departure.time,
      source: departure.source,
    })),
  };
}

export function isValidLisbonStatusPayload(payload: unknown): boolean {
  if (typeof payload !== "object" || payload === null || !("resposta" in payload)) {
    return false;
  }

  const response = (payload as { resposta?: unknown }).resposta;
  if (typeof response !== "object" || response === null || Array.isArray(response)) {
    return false;
  }

  const statusRecord = response as Record<string, unknown>;
  return ["azul", "amarela", "verde", "vermelha"].every((line) => (
    typeof statusRecord[line] === "string" && statusRecord[line].trim().length > 0
  ));
}

export function createMobileLisbonStatus(payload: unknown) {
  return parseLisbonStatus(payload).map(({ line, value }) => ({
    line,
    state: lineState(value),
    label: formatLineStatus(value),
    reason: formatLineReason(value),
  }));
}

function lineState(value: unknown): "operational" | "delayed" | "interrupted" | "unknown" {
  const status = classifyLineStatus(value);
  if (status === "operational") return "operational";
  if (status === "interrupted") return "interrupted";
  if (status === "delayed" || status === "station_closed") return "delayed";
  return "unknown";
}
