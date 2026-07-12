function resolveWaitingDestinations(payload) {
  return payload;
}

function waitingPayloadForStation(payload, station) {
  if (!Array.isArray(payload?.resposta)) return null;
  const stationCode = String(station || "").toUpperCase();
  const resposta = payload.resposta.filter((record) => String(record.stop_id || "").toUpperCase() === stationCode);
  if (!resposta.length) return null;
  return { ...payload, resposta };
}

module.exports = {
  resolveWaitingDestinations,
  waitingPayloadForStation,
};
