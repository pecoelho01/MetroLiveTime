export interface WaitingPayload {
  resposta: Array<Record<string, unknown>>;
  [key: string]: unknown;
}

export function resolveWaitingDestinations<T>(payload: T): T {
  return payload;
}

export function waitingPayloadForStation(
  payload: unknown,
  stationCode: string,
): WaitingPayload | null {
  if (!isWaitingPayload(payload)) {
    return null;
  }

  const normalizedStationCode = stationCode.toUpperCase();
  const stationDepartures = payload.resposta.filter((record) => (
    String(record.stop_id || "").toUpperCase() === normalizedStationCode
  ));

  return stationDepartures.length > 0
    ? { ...payload, resposta: stationDepartures }
    : null;
}

export function isWaitingPayload(value: unknown): value is WaitingPayload {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  return Array.isArray((value as Partial<WaitingPayload>).resposta);
}
