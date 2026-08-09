import { decodeHtml } from "@/app/lib/text";
import type {
  ElevatorEquipment,
  ElevatorStatus,
} from "@/server/features/elevators/elevators.types";

export function parseElevatorStatus(html: string): ElevatorStatus {
  const stationPattern =
    /<div class="accordionElev__title"><div[^>]*>([^<]+)<\/div>/g;
  const stationMarkers = [...html.matchAll(stationPattern)];
  const equipmentByStation = new Map<string, ElevatorEquipment[]>();

  stationMarkers.forEach((marker, index) => {
    const stationName = decodeHtml(marker[1]);
    const markerIndex = marker.index || 0;
    const nextStationIndex =
      stationMarkers[index + 1]?.index ?? html.length;
    const tableEndIndex = html.indexOf("</tbody>", markerIndex);
    const blockEndIndex =
      tableEndIndex >= 0 && tableEndIndex < nextStationIndex
        ? tableEndIndex + 8
        : nextStationIndex;
    const stationHtml = html.slice(markerIndex, blockEndIndex);
    const equipment = parseStationEquipment(stationHtml);

    if (equipment.length === 0) {
      return;
    }

    const uniqueEquipment = equipmentByStation.get(stationName) || [];

    for (const item of equipment) {
      const alreadyAdded = uniqueEquipment.some((existingItem) => (
        existingItem.number === item.number
        && existingItem.location === item.location
      ));

      if (!alreadyAdded) {
        uniqueEquipment.push(item);
      }
    }

    equipmentByStation.set(stationName, uniqueEquipment);
  });

  return {
    updatedAt: new Date().toISOString(),
    source: "Metropolitano de Lisboa",
    stations: [...equipmentByStation].map(([name, equipment]) => {
      const operational = equipment.filter(
        (item) => item.operational,
      ).length;
      const outOfService = equipment.length - operational;

      return {
        name,
        total: equipment.length,
        operational,
        outOfService,
        status: outOfService === 0 ? "operational" : "disrupted",
        equipment,
      };
    }),
  };
}

function parseStationEquipment(stationHtml: string): ElevatorEquipment[] {
  const rows = stationHtml.matchAll(
    /<tr[^>]*>\s*<td>[\s\S]*?<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>/g,
  );

  return [...rows].map((row) => {
    const number = textFromHtml(row[1]);
    const location = textFromHtml(row[2]);
    const label = textFromHtml(row[3]);

    return {
      number,
      location,
      label,
      operational: /^operacional$/i.test(label),
    };
  });
}

function textFromHtml(value: unknown): string {
  return decodeHtml(
    String(value ?? "")
      .replace(/<br\s*\/?>/gi, " / ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}
