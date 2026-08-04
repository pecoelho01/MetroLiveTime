import { normalizeText } from "@/app/lib/text";

export interface LineStatus {
  line: string;
  value: string;
}

export function isLineOperational(value: unknown): boolean {
  return String(value ?? "").trim().toLowerCase() === "ok";
}

export function isLineInterrupted(value: unknown): boolean {
  return /interromp|interrup|suspend|parad|sem circul|encerr|fora de servico/.test(
    normalizeText(value),
  );
}

export function formatLineStatus(value: unknown): string {
  const text = String(value || "Indisponível").trim();
  const normalized = normalizeText(text);

  if (normalized === "ok") return "Operacional";
  if (isLineInterrupted(value)) return "Circulação interrompida";
  if (/condicion|atras|perturb|problema/.test(normalized)) return "Circulação com atrasos";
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
