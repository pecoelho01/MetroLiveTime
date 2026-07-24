interface WaitingPayload {
  resposta?: Array<Record<string, unknown>>;
  [key: string]: unknown;
}

export function resolveWaitingDestinations<T>(payload: T): T {
  return payload;
}

export function waitingPayloadForStation(
  payload: unknown,
  station: string,
): WaitingPayload | null {
  if (!isWaitingPayload(payload) || !Array.isArray(payload.resposta)) return null;
  const stationCode = station.toUpperCase();
  const resposta = payload.resposta.filter((record) => (
    String(record.stop_id || "").toUpperCase() === stationCode
  ));
  return resposta.length > 0 ? { ...payload, resposta } : null;
}

function isWaitingPayload(value: unknown): value is WaitingPayload {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
