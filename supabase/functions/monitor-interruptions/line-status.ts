export type LineStatusKind =
  | "operational"
  | "interrupted"
  | "delayed"
  | "station_closed"
  | "out_of_service"
  | "unknown";

const RESOLVED_STATUS_PATTERN = /reabri|restabelec|normaliz|retomad|circulacao normal/;
const EXPLICIT_INTERRUPTED_STATUS_PATTERNS = [
  /circulacao interromp/,
  /circulacao suspens|circulacao parad/,
  /sem circulacao|nao circula|linha .*fora de servico/,
  /circulacao (?:so|apenas) (?:se|de) efetua/,
];
const INTERRUPTION_STATUS_PATTERN = /interrup/;
const DELAYED_STATUS_PATTERN =
  /atras|condicion|perturb|problema|tempo de espera.*superior/;
const STATION_CLOSED_STATUS_PATTERN = /estacao .*encerrad|encerrad.*estacao/;
const OUT_OF_SERVICE_STATUS_PATTERN =
  /servico encerrad|linha .*encerrad.*(?:00|meia.noite)/;

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function classifyLineStatus(value: string): LineStatusKind {
  const status = normalizeText(value);
  const resolved = status === "ok"
    || status === "normal"
    || RESOLVED_STATUS_PATTERN.test(status);

  if (OUT_OF_SERVICE_STATUS_PATTERN.test(status)) {
    return "out_of_service";
  }

  if (STATION_CLOSED_STATUS_PATTERN.test(status)) {
    return "station_closed";
  }

  if (EXPLICIT_INTERRUPTED_STATUS_PATTERNS.some((pattern) => pattern.test(status))) {
    return "interrupted";
  }

  if (DELAYED_STATUS_PATTERN.test(status)) {
    return "delayed";
  }

  if (resolved) {
    return "operational";
  }

  if (INTERRUPTION_STATUS_PATTERN.test(status)) {
    return "interrupted";
  }

  return "unknown";
}

export function isInterruptedLineStatus(value: string): boolean {
  return classifyLineStatus(value) === "interrupted";
}

export function hasLineProblem(value: string): boolean {
  const status = classifyLineStatus(value);
  return status === "interrupted"
    || status === "delayed"
    || status === "station_closed";
}
