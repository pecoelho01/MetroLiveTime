import { inflateSync } from "node:zlib";

// Funções puras usadas por check-contrast.mjs. Não dependem do browser para poderem ser testadas.

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CHANNELS_BY_COLOR_TYPE = { 2: 3, 6: 4 };

export const NORMAL_TEXT_MINIMUM = 4.5;
export const LARGE_TEXT_MINIMUM = 3;
const LARGE_TEXT_SIZE = 24;
const LARGE_BOLD_TEXT_SIZE = 18.66;
const BOLD_WEIGHT = 700;

// Píxeis a menos desta distância da cor do texto são tratados como letras (incluindo antialiasing).
const TEXT_PIXEL_DISTANCE = 40;
// O fundo é lido nas faixas de cima e de baixo da linha de texto, onde quase não há letras.
// Assim funciona também com texto translúcido, cujas letras não têm a cor declarada no CSS.
const BACKGROUND_BAND_RATIO = 0.2;

function readPngChunks(buffer) {
  if (!buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("A imagem não é um PNG válido.");
  }

  let header = null;
  const dataChunks = [];
  for (let offset = 8; offset < buffer.length; ) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      header = {
        width: data.readUInt32BE(0),
        height: data.readUInt32BE(4),
        bitDepth: data[8],
        colorType: data[9],
        interlace: data[12],
      };
    } else if (type === "IDAT") {
      dataChunks.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }

  if (!header) throw new Error("PNG sem cabeçalho IHDR.");
  return { header, compressed: Buffer.concat(dataChunks) };
}

function paeth(left, up, upLeft) {
  const estimate = left + up - upLeft;
  const distanceLeft = Math.abs(estimate - left);
  const distanceUp = Math.abs(estimate - up);
  const distanceUpLeft = Math.abs(estimate - upLeft);
  if (distanceLeft <= distanceUp && distanceLeft <= distanceUpLeft) return left;
  return distanceUp <= distanceUpLeft ? up : upLeft;
}

function unfilterRow({ filter, row, previous, channels }) {
  for (let index = 0; index < row.length; index += 1) {
    const left = index >= channels ? row[index - channels] : 0;
    const up = previous ? previous[index] : 0;
    const upLeft = previous && index >= channels ? previous[index - channels] : 0;
    if (filter === 1) row[index] = (row[index] + left) & 0xff;
    else if (filter === 2) row[index] = (row[index] + up) & 0xff;
    else if (filter === 3) row[index] = (row[index] + ((left + up) >> 1)) & 0xff;
    else if (filter === 4) row[index] = (row[index] + paeth(left, up, upLeft)) & 0xff;
    else if (filter !== 0) throw new Error(`Filtro PNG desconhecido: ${filter}.`);
  }
}

// Descodifica PNG de 8 bits RGB ou RGBA sem entrelaçamento (o formato das capturas do Chromium).
export function decodePng(buffer) {
  const { header, compressed } = readPngChunks(buffer);
  const channels = CHANNELS_BY_COLOR_TYPE[header.colorType];
  if (header.bitDepth !== 8 || !channels || header.interlace !== 0) {
    throw new Error("Só são suportados PNG de 8 bits RGB/RGBA sem entrelaçamento.");
  }

  const raw = inflateSync(compressed);
  const stride = header.width * channels;
  const data = Buffer.alloc(stride * header.height);
  let previous = null;
  for (let y = 0; y < header.height; y += 1) {
    const start = y * (stride + 1);
    const row = Buffer.from(raw.subarray(start + 1, start + 1 + stride));
    unfilterRow({ filter: raw[start], row, previous, channels });
    row.copy(data, y * stride);
    previous = row;
  }

  return { width: header.width, height: header.height, channels, data };
}

// Aceita as formas que o Chromium devolve em getComputedStyle: rgb(), rgba() e color(srgb ...).
export function parseCssColor(value) {
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const [red, green, blue, alpha = 1] = rgb[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { red, green, blue, alpha };
  }

  const srgb = value.match(/^color\(srgb ([^)]+)\)$/);
  if (srgb) {
    const [red, green, blue, alpha = 1] = srgb[1].split(/[\s/]+/).filter(Boolean).map(Number);
    return { red: red * 255, green: green * 255, blue: blue * 255, alpha };
  }

  return null;
}

function channelLuminance(value) {
  const normalized = value / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance({ red, green, blue }) {
  return 0.2126 * channelLuminance(red) + 0.7152 * channelLuminance(green) + 0.0722 * channelLuminance(blue);
}

export function contrastRatio(firstColor, secondColor) {
  const [lighter, darker] = [relativeLuminance(firstColor), relativeLuminance(secondColor)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

export function blendOver(foreground, background) {
  const alpha = foreground.alpha ?? 1;
  return {
    red: foreground.red * alpha + background.red * (1 - alpha),
    green: foreground.green * alpha + background.green * (1 - alpha),
    blue: foreground.blue * alpha + background.blue * (1 - alpha),
  };
}

export function requiredContrast({ fontSize, fontWeight }) {
  const isLarge = fontSize >= LARGE_TEXT_SIZE || (fontSize >= LARGE_BOLD_TEXT_SIZE && fontWeight >= BOLD_WEIGHT);
  return isLarge ? LARGE_TEXT_MINIMUM : NORMAL_TEXT_MINIMUM;
}

function mostFrequentColor(image, boxes, shouldSkip) {
  const counts = new Map();
  let color = null;
  let bestCount = 0;
  for (const box of boxes) {
    for (let y = Math.max(0, box.top); y < Math.min(image.height, box.bottom); y += 1) {
      for (let x = Math.max(0, box.left); x < Math.min(image.width, box.right); x += 1) {
        const pixel = readPixel(image, x, y);
        if (shouldSkip(pixel)) continue;

        const key = (pixel.red >> 3) * 1024 + (pixel.green >> 3) * 32 + (pixel.blue >> 3);
        const count = (counts.get(key) ?? 0) + 1;
        counts.set(key, count);
        if (count > bestCount) {
          bestCount = count;
          color = pixel;
        }
      }
    }
  }
  return color;
}

/**
 * Cor de fundo por trás de um texto: a cor mais frequente nas caixas indicadas, ignorando os
 * píxeis próximos da cor do texto. Os tons são agrupados porque o fundo tem gradientes suaves.
 * Se todos os píxeis estiverem perto da cor do texto, o fundo é praticamente igual ao texto:
 * usa-se então a cor mais frequente sem exclusões, para o texto ilegível falhar em vez de
 * desaparecer da medição. Só devolve null quando as caixas ficam fora da imagem.
 */
export function dominantBackground(image, boxes, textColor) {
  const isTextPixel = (pixel) => colorDistance(pixel, textColor) < TEXT_PIXEL_DISTANCE;
  return mostFrequentColor(image, boxes, isTextPixel) ?? mostFrequentColor(image, boxes, () => false);
}

function readPixel(image, x, y) {
  const index = (y * image.width + x) * image.channels;
  return { red: image.data[index], green: image.data[index + 1], blue: image.data[index + 2] };
}

function colorDistance(first, second) {
  return Math.hypot(first.red - second.red, first.green - second.green, first.blue - second.blue);
}

function backgroundBands(box) {
  const bandHeight = Math.max(1, Math.round((box.bottom - box.top) * BACKGROUND_BAND_RATIO));
  return [
    { ...box, bottom: box.top + bandHeight },
    { ...box, top: box.bottom - bandHeight },
  ];
}

/** Mede um texto contra a captura. Devolve null só quando o texto fica fora da imagem. */
export function measureTextRun(image, run) {
  const textColor = parseCssColor(run.color);
  if (!textColor) return null;

  const box = {
    left: Math.floor(run.rect.left * run.scale),
    top: Math.floor(run.rect.top * run.scale),
    right: Math.ceil(run.rect.right * run.scale),
    bottom: Math.ceil(run.rect.bottom * run.scale),
  };
  const background = dominantBackground(image, backgroundBands(box), textColor);
  if (!background) return null;

  const ratio = contrastRatio(blendOver(textColor, background), background);
  const required = requiredContrast(run);
  return { ratio, required, passes: run.disabled || ratio >= required };
}
