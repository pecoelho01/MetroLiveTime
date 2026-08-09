import type { LineState } from "@/api/contracts";

export const colors = {
  background: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceMuted: "#E8EEF0",
  text: "#172126",
  textMuted: "#607078",
  primary: "#006B61",
  primaryPressed: "#005149",
  border: "#D5DFE2",
  borderStrong: "#B9C8D0",
  warning: "#8A5500",
  warningBackground: "#FFF0CE",
  danger: "#A42828",
  success: "#237A45",
} as const;

const lineColors: Record<string, string> = {
  Azul: "#1769AA",
  Amarela: "#D39B00",
  Verde: "#258641",
  Vermelha: "#D13B3B",
  A: "#277AC0",
  B: "#D84343",
  Bx: "#D84343",
  C: "#49A453",
  D: "#E5B327",
  E: "#8054A8",
  F: "#E8792E",
};

export function lineColor(line: string): string {
  return lineColors[line] ?? colors.textMuted;
}

export function statusColor(state: LineState): string {
  if (state === "operational") return colors.success;
  if (state === "delayed") return colors.warning;
  if (state === "interrupted") return colors.danger;
  return colors.textMuted;
}
