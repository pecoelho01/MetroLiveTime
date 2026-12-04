import { asRecord, createHttpError } from "@/server/http";

export function mapInterruptionSummary(payload: unknown) {
  const row = asRecord(Array.isArray(payload) ? payload[0] : payload);
  if (!row) {
    throw createHttpError("O resumo de interrupções está vazio.", 502);
  }
  return {
    last24Hours: safeCount(row.last_24_hours),
    last7Days: safeCount(row.last_7_days),
    last30Days: safeCount(row.last_30_days),
    lines: normalizeLineBreakdown(row.line_breakdown),
    updatedAt: row.updated_at || null,
  };
}

export function normalizeLineBreakdown(value: unknown) {
  const source = asRecord(value) || {};
  return ["Azul", "Amarela", "Verde", "Vermelha"].reduce<Record<string, {
    last24Hours: number;
    last7Days: number;
    last30Days: number;
  }>>((lines, line) => {
    const counts = asRecord(source[line]) || {};
    lines[line] = {
      last24Hours: safeCount(counts.last_24_hours),
      last7Days: safeCount(counts.last_7_days),
      last30Days: safeCount(counts.last_30_days),
    };
    return lines;
  }, {});
}

export function safeCount(value: unknown): number {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
}
