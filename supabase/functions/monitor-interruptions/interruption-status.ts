const NIGHTLY_CLOSURE_START_HOUR = 0;
const NIGHTLY_CLOSURE_END_HOUR = 5;

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function isScheduledClosureStatus(value: string) {
  return /^linha (azul|amarela|verde|vermelha):?\s+(servico )?encerrad[ao]$/.test(
    normalizeText(value),
  );
}

function getLisbonHour(observedAt: Date) {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Lisbon",
    hour: "2-digit",
    hourCycle: "h23",
  }).format(observedAt);

  return Number(hour);
}

export function isInterrupted(value: string, observedAt: Date) {
  const lisbonHour = getLisbonHour(observedAt);
  const isNightlyClosure = isScheduledClosureStatus(value)
    && lisbonHour >= NIGHTLY_CLOSURE_START_HOUR
    && lisbonHour < NIGHTLY_CLOSURE_END_HOUR;

  if (isNightlyClosure) return false;

  return /interromp|interrup|suspend|parad|sem circul|encerr|fora de servico/.test(
    normalizeText(value),
  );
}
