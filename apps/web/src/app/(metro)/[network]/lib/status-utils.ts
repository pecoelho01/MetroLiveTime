import { normalizeText } from "@/app/lib/text";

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

export interface LineStatus {
  line: string;
  value: string;
}

export type LineStatusKind =
  | "operational"
  | "interrupted"
  | "delayed"
  | "station_closed"
  | "out_of_service"
  | "unknown";

export function classifyLineStatus(value: unknown): LineStatusKind {
  const status = normalizeText(value).trim();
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

export function isLineOperational(value: unknown): boolean {
  return classifyLineStatus(value) === "operational";
}

export function isLineInterrupted(value: unknown): boolean {
  return classifyLineStatus(value) === "interrupted";
}

export function hasLineProblem(value: unknown): boolean {
  const status = classifyLineStatus(value);
  return status === "interrupted"
    || status === "delayed"
    || status === "station_closed";
}

export function formatLineStatus(value: unknown): string {
  const text = String(value || "Indisponível").trim();
  const status = classifyLineStatus(value);

  if (status === "operational") return "Operacional";
  if (status === "interrupted") return "Circulação interrompida";
  if (status === "delayed") return "Circulação com atrasos";
  return text;
}

export function formatLineReason(value: unknown): string {
  const text = String(value ?? "").trim();
  if (!text || isLineOperational(text) || text === formatLineStatus(text)) return "";
  return text;
}

export function parseLisbonStatus(payload: unknown): LineStatus[] {
  const response = (
    typeof payload === "object" && payload !== null && "resposta" in payload
      ? (payload as { resposta?: Record<string, unknown> }).resposta
      : null
  ) ?? {};

  return [
    { line: "Azul", value: String(response.azul ?? "") },
    { line: "Amarela", value: String(response.amarela ?? "") },
    { line: "Verde", value: String(response.verde ?? "") },
    { line: "Vermelha", value: String(response.vermelha ?? "") },
  ];
}
