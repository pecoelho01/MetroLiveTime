const YELLOW_ROUTE = ["OD", "SR", "AX", "LU", "QC", "CG", "CU", "EC", "CP", "SA", "PI", "MP", "RA"];
const CAMPO_GRANDE_INDEX = YELLOW_ROUTE.indexOf("CG");
const MIN_SEGMENT_SECONDS = 30;
const MAX_SEGMENT_SECONDS = 180;

function timestampSeconds(timestamp) {
  const text = String(timestamp || "");
  if (!/^\d{14}$/.test(text)) return null;

  return Date.UTC(
    Number(text.slice(0, 4)),
    Number(text.slice(4, 6)) - 1,
    Number(text.slice(6, 8)),
    Number(text.slice(8, 10)),
    Number(text.slice(10, 12)),
    Number(text.slice(12, 14)),
  ) / 1000;
}

function predictions(record) {
  const baseSeconds = timestampSeconds(record?.hora);

  return [1, 2, 3].flatMap((position) => {
    const trainKey = position === 1 ? "comboio" : `comboio${position}`;
    const arrivalKey = `tempoChegada${position}`;
    const trainId = record?.[trainKey];
    const waitSeconds = Number(record?.[arrivalKey]);

    if (!trainId || baseSeconds == null || !Number.isFinite(waitSeconds)) return [];
    return [{ position, trainId: String(trainId), arrivalSeconds: baseSeconds + waitSeconds }];
  });
}

function confirmsOdivelas(records, sourceRecord, prediction) {
  const sourceIndex = YELLOW_ROUTE.indexOf(String(sourceRecord.stop_id || "").toUpperCase());
  if (sourceIndex <= CAMPO_GRANDE_INDEX) return false;

  return records.some((candidate) => {
    if (String(candidate.destino) !== "43") return false;

    const candidateIndex = YELLOW_ROUTE.indexOf(String(candidate.stop_id || "").toUpperCase());
    if (candidateIndex < 0 || candidateIndex === sourceIndex) return false;

    const matchingPrediction = predictions(candidate).find((item) => item.trainId === prediction.trainId);
    if (!matchingPrediction) return false;

    const stationDistance = Math.abs(candidateIndex - sourceIndex);
    const timeDifference = matchingPrediction.arrivalSeconds - prediction.arrivalSeconds;
    const movesTowardOdivelas = candidateIndex < sourceIndex
      ? timeDifference > 0
      : timeDifference < 0;
    const absoluteDifference = Math.abs(timeDifference);

    return movesTowardOdivelas
      && absoluteDifference >= stationDistance * MIN_SEGMENT_SECONDS
      && absoluteDifference <= stationDistance * MAX_SEGMENT_SECONDS;
  });
}

function resolveWaitingDestinations(payload) {
  if (!Array.isArray(payload?.resposta)) return payload;

  const records = payload.resposta;
  const resposta = records.map((record) => {
    if (String(record.destino) !== "45") return record;

    const resolved = { ...record };
    let changed = false;

    predictions(record).forEach((prediction) => {
      if (!confirmsOdivelas(records, record, prediction)) return;
      resolved[`destino${prediction.position}`] = "43";
      resolved[`origemDestino${prediction.position}`] = "inferido";
      changed = true;
    });

    return changed ? resolved : record;
  });

  return { ...payload, resposta };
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
