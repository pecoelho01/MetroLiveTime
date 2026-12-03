import { decodeHtml } from "@/app/lib/text";
import type {
  ElevatorEquipment,
  ElevatorStationStatus,
  ElevatorStatus,
} from "@/server/features/elevators/elevators.types";

const STATION_TITLE_PATTERN = /<div class="accordionElev__title"><div[^>]*>([^<]+)<\/div>/g;
const TABLE_BODY_END = "</tbody>";

export function parseElevatorStatus(html: string): ElevatorStatus {
  const stationMarkers = [...html.matchAll(STATION_TITLE_PATTERN)];
  const equipmentByStation = new Map<string, ElevatorEquipment[]>();

  stationMarkers.forEach((marker, index) => {
    const stationName = decodeHtml(marker[1]);
    const nextMarkerIndex = stationMarkers[index + 1]?.index ?? html.length;
    const stationHtml = sliceStationBlock(html, marker.index || 0, nextMarkerIndex);
    const stationEquipment = parseStationEquipment(stationHtml);

    if (stationEquipment.length > 0) {
      const knownEquipment = equipmentByStation.get(stationName) || [];
      equipmentByStation.set(stationName, addMissingEquipment(knownEquipment, stationEquipment));
    }
  });

  return {
    updatedAt: new Date().toISOString(),
    source: "Metropolitano de Lisboa",
    stations: [...equipmentByStation].map(([name, equipment]) => summarizeStation(name, equipment)),
  };
}

/** O bloco de uma estação termina na sua tabela ou, se não existir, no título seguinte. */
function sliceStationBlock(html: string, markerIndex: number, nextMarkerIndex: number): string {
  const tableEndIndex = html.indexOf(TABLE_BODY_END, markerIndex);
  const blockEndIndex = tableEndIndex >= 0 && tableEndIndex < nextMarkerIndex
    ? tableEndIndex + TABLE_BODY_END.length
    : nextMarkerIndex;
  return html.slice(markerIndex, blockEndIndex);
}

/** A página pode repetir a mesma estação; cada equipamento só é contado uma vez. */
function addMissingEquipment(
  knownEquipment: ElevatorEquipment[],
  newEquipment: ElevatorEquipment[],
): ElevatorEquipment[] {
  const mergedEquipment = [...knownEquipment];
  for (const elevator of newEquipment) {
    const isAlreadyKnown = mergedEquipment.some((knownElevator) => (
      knownElevator.number === elevator.number
      && knownElevator.location === elevator.location
    ));
    if (!isAlreadyKnown) mergedEquipment.push(elevator);
  }
  return mergedEquipment;
}

function summarizeStation(name: string, equipment: ElevatorEquipment[]): ElevatorStationStatus {
  const operational = equipment.filter((elevator) => elevator.operational).length;
  const outOfService = equipment.length - operational;

  return {
    name,
    total: equipment.length,
    operational,
    outOfService,
    status: outOfService === 0 ? "operational" : "disrupted",
    equipment,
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
