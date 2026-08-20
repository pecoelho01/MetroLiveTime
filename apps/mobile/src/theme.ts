import type { LineState } from "@/api/contracts";

export const lightColors = {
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

export const darkColors: ColorPalette = {
  background: "#101719",
  surface: "#172126",
  surfaceMuted: "#243238",
  text: "#F2F6F7",
  textMuted: "#A8B8BE",
  primary: "#55C7B8",
  primaryPressed: "#80D9CE",
  border: "#314249",
  borderStrong: "#4A5E66",
  warning: "#F2BC5B",
  warningBackground: "#382B16",
  danger: "#FF8585",
  success: "#65C98B",
};

export type ColorPalette = Record<keyof typeof lightColors, string>;

// Mantido para código sem contexto visual, como helpers de estado.
export const colors = lightColors;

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

export function lineColor(line: string, palette: ColorPalette = lightColors): string {
  return lineColors[line] ?? palette.textMuted;
}

export function statusColor(state: LineState, palette: ColorPalette = lightColors): string {
  if (state === "operational") return palette.success;
  if (state === "delayed") return palette.warning;
  if (state === "interrupted") return palette.danger;
  return palette.textMuted;
}
