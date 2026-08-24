export interface ElevatorStatistics {
  operational: number;
  total: number;
  percentage: number;
}

export function parseElevatorStatistics(payload: unknown): ElevatorStatistics {
  if (!isRecord(payload) || !Array.isArray(payload.stations)) {
    throw new Error("Resposta dos elevadores inválida");
  }

  const totals = payload.stations.reduce(
    (summary, station) => {
      if (!isElevatorStationStatus(station)) {
        throw new Error("Estado de elevador inválido");
      }

      return {
        operational: summary.operational + station.operational,
        total: summary.total + station.total,
      };
    },
    { operational: 0, total: 0 },
  );

  if (totals.total === 0) {
    throw new Error("Não existem elevadores para contabilizar");
  }

  return {
    ...totals,
    percentage: Math.round((totals.operational / totals.total) * 100),
  };
}

function isElevatorStationStatus(
  station: unknown,
): station is { operational: number; total: number } {
  if (!isRecord(station)) {
    return false;
  }

  const { operational, total } = station;
  return typeof operational === "number"
    && typeof total === "number"
    && Number.isInteger(operational)
    && Number.isInteger(total)
    && operational >= 0
    && total >= 0
    && operational <= total;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
