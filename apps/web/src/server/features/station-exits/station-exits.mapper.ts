import { decodeHtml, normalizeText } from "@/app/lib/text";
import type {
  OverpassResponse,
  StationExit,
} from "@/server/features/station-exits/station-exits.types";

export function parseCatalogStationExits(html: string, stationCode: string): StationExit[] {
  const exitLists = [...html.matchAll(/<ul class="exit-list">([\s\S]*?)<\/ul>/gi)];
  return exitLists.flatMap((list) => {
    return [...list[1].matchAll(
      /<li class="([^"]*)">[\s\S]*?query=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)"[^>]*>([\s\S]*?)<\/a>/gi,
    )].map((match, index): StationExit => ({
      id: `${stationCode}-${index}-${match[2]}-${match[3]}`,
      latitude: Number(match[2]),
      longitude: Number(match[3]),
      label: decodeHtml(match[4]),
      ref: "",
      wheelchair: /\blift\b/i.test(match[1]) ? "yes" : "",
      elevator: /\blift\b/i.test(match[1]),
      source: "station-signage",
    }));
  }).filter((exit) => exit.label && Number.isFinite(exit.latitude) && Number.isFinite(exit.longitude));
}

export function mapOpenStreetMapExits(
  response: OverpassResponse,
  stationName: string,
): StationExit[] {
  const stationKey = normalizeText(stationName);

  return (response.elements || [])
    .filter((entrance) => normalizeText(entrance.tags?.name) === stationKey)
    .map((entrance): StationExit => ({
      id: entrance.id,
      latitude: Number(entrance.lat),
      longitude: Number(entrance.lon),
      ref: entrance.tags?.ref || "",
      wheelchair: entrance.tags?.wheelchair || "",
      elevator: entrance.tags?.highway === "elevator",
      label: "",
      source: "openstreetmap",
    }))
    .filter((exit) => Number.isFinite(exit.latitude) && Number.isFinite(exit.longitude));
}
