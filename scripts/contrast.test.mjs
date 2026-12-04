import assert from "node:assert/strict";
import test from "node:test";
import { crc32, deflateSync } from "node:zlib";
import {
  blendOver,
  contrastRatio,
  decodePng,
  dominantBackground,
  measureTextRun,
  parseCssColor,
  requiredContrast,
} from "./contrast.mjs";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const WHITE = { red: 255, green: 255, blue: 255 };
const BLACK = { red: 0, green: 0, blue: 0 };

function pngChunk(type, data) {
  const typeAndData = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([length, typeAndData, checksum]);
}

function paethPredictor(left, up, upLeft) {
  const estimate = left + up - upLeft;
  const distances = [left, up, upLeft].map((value) => Math.abs(estimate - value));
  if (distances[0] <= distances[1] && distances[0] <= distances[2]) return left;
  return distances[1] <= distances[2] ? up : upLeft;
}

// Valor que o codificador PNG subtrai a cada byte, para o filtro indicado.
function filterPrediction({ filter, pixels, previous, index, channels }) {
  const left = index >= channels ? pixels[index - channels] : 0;
  const up = previous[index];
  const upLeft = index >= channels ? previous[index - channels] : 0;
  if (filter === 1) return left;
  if (filter === 2) return up;
  if (filter === 3) return (left + up) >> 1;
  if (filter === 4) return paethPredictor(left, up, upLeft);
  return 0;
}

function encodeRow({ row, filter, previous, channels }) {
  const pixels = Buffer.from(
    row.flatMap(({ red, green, blue, alpha = 255 }) => (channels === 4 ? [red, green, blue, alpha] : [red, green, blue])),
  );
  const filtered = Buffer.from(pixels);
  for (let index = 0; index < pixels.length; index += 1) {
    filtered[index] = (pixels[index] - filterPrediction({ filter, pixels, previous, index, channels })) & 0xff;
  }
  return { pixels, encoded: Buffer.concat([Buffer.from([filter]), filtered]) };
}

function splitInto(buffer, parts) {
  const size = Math.ceil(buffer.length / parts);
  return Array.from({ length: parts }, (_, part) => buffer.subarray(part * size, (part + 1) * size));
}

/**
 * Cria um PNG com todas as linhas no filtro indicado (0 a 4). `channels` 3 gera RGB e 4 gera RGBA;
 * `dataChunks` divide os dados comprimidos em vários blocos IDAT; `header` substitui campos do IHDR.
 */
function createPng(rows, { filter = 0, channels = 3, dataChunks = 1, header: headerOverrides = {} } = {}) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(rows[0].length, 0);
  header.writeUInt32BE(rows.length, 4);
  header[8] = headerOverrides.bitDepth ?? 8;
  header[9] = headerOverrides.colorType ?? (channels === 4 ? 6 : 2);
  header[12] = headerOverrides.interlace ?? 0;

  let previous = Buffer.alloc(rows[0].length * channels);
  const encodedRows = rows.map((row) => {
    const { pixels, encoded } = encodeRow({ row, filter, previous, channels });
    previous = pixels;
    return encoded;
  });

  const compressed = deflateSync(Buffer.concat(encodedRows));
  return Buffer.concat([
    PNG_SIGNATURE,
    pngChunk("IHDR", header),
    ...splitInto(compressed, dataChunks).map((part) => pngChunk("IDAT", part)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function solidImage(width, height, color) {
  return decodePng(createPng(Array.from({ length: height }, () => Array.from({ length: width }, () => color))));
}

test("calcula o contraste WCAG entre preto e branco e entre cores iguais", () => {
  assert.equal(contrastRatio(BLACK, WHITE), 21);
  assert.equal(contrastRatio(WHITE, WHITE), 1);
});

test("lê as formas de cor devolvidas pelo Chromium", () => {
  assert.deepEqual(parseCssColor("rgb(98, 110, 117)"), { red: 98, green: 110, blue: 117, alpha: 1 });
  assert.deepEqual(parseCssColor("rgba(0, 0, 0, 0.5)"), { red: 0, green: 0, blue: 0, alpha: 0.5 });
  assert.deepEqual(parseCssColor("color(srgb 1 0 0 / 0.25)"), { red: 255, green: 0, blue: 0, alpha: 0.25 });
  assert.equal(parseCssColor("oklch(0.5 0.1 200)"), null);
});

test("mistura texto translúcido com o fundo", () => {
  assert.deepEqual(blendOver({ ...BLACK, alpha: 0.5 }, WHITE), { red: 127.5, green: 127.5, blue: 127.5 });
});

test("aplica 3:1 só a texto grande", () => {
  assert.equal(requiredContrast({ fontSize: 24, fontWeight: 400 }), 3);
  assert.equal(requiredContrast({ fontSize: 19, fontWeight: 700 }), 3);
  assert.equal(requiredContrast({ fontSize: 19, fontWeight: 400 }), 4.5);
  assert.equal(requiredContrast({ fontSize: 17.26, fontWeight: 800 }), 4.5);
});

test("descodifica PNG com todos os filtros de linha", () => {
  const rows = [
    [{ red: 10, green: 20, blue: 30 }, { red: 200, green: 100, blue: 50 }],
    [{ red: 255, green: 0, blue: 128 }, { red: 1, green: 2, blue: 3 }],
  ];
  for (const filter of [0, 1, 2, 3, 4]) {
    const image = decodePng(createPng(rows, { filter }));
    assert.equal(image.width, 2);
    assert.deepEqual([...image.data], [10, 20, 30, 200, 100, 50, 255, 0, 128, 1, 2, 3], `filtro ${filter}`);
  }
});

test("descodifica PNG RGBA com todos os filtros de linha", () => {
  const rows = [
    [{ red: 10, green: 20, blue: 30, alpha: 255 }, { red: 200, green: 100, blue: 50, alpha: 128 }],
    [{ red: 255, green: 0, blue: 128, alpha: 0 }, { red: 1, green: 2, blue: 3, alpha: 64 }],
  ];
  for (const filter of [0, 1, 2, 3, 4]) {
    const image = decodePng(createPng(rows, { filter, channels: 4 }));
    assert.equal(image.channels, 4);
    assert.deepEqual([...image.data], [10, 20, 30, 255, 200, 100, 50, 128, 255, 0, 128, 0, 1, 2, 3, 64], `filtro ${filter}`);
  }
});

test("junta os dados de vários blocos IDAT", () => {
  const rows = Array.from({ length: 6 }, (_, y) => Array.from({ length: 5 }, (_, x) => ({ red: x * 40, green: y * 40, blue: 7 })));
  const single = decodePng(createPng(rows, { filter: 4 }));
  const split = decodePng(createPng(rows, { filter: 4, dataChunks: 3 }));
  assert.deepEqual([...split.data], [...single.data]);
});

test("rejeita ficheiros que não são PNG e formatos não suportados", () => {
  const row = [WHITE];
  assert.throws(() => decodePng(Buffer.from("not a png")), /PNG válido/);
  assert.throws(() => decodePng(createPng([row], { header: { bitDepth: 16 } })), /8 bits RGB\/RGBA/);
  assert.throws(() => decodePng(createPng([row], { header: { interlace: 1 } })), /8 bits RGB\/RGBA/);
  assert.throws(() => decodePng(createPng([row], { header: { colorType: 3 } })), /8 bits RGB\/RGBA/);
  assert.throws(() => decodePng(Buffer.concat([PNG_SIGNATURE, pngChunk("IEND", Buffer.alloc(0))])), /IHDR/);
});

test("encontra o fundo ignorando os píxeis das letras", () => {
  const background = { red: 240, green: 240, blue: 221 };
  const text = { red: 98, green: 110, blue: 117 };
  // Mais píxeis de letra do que de fundo: o fundo tem de ganhar na mesma.
  const row = [text, text, text, background, background];
  const image = decodePng(createPng([row, row]));
  assert.deepEqual(dominantBackground(image, [{ left: 0, top: 0, right: 5, bottom: 2 }], text), background);
});

test("lê o fundo de texto translúcido nas margens da linha", () => {
  const background = { red: 17, green: 35, blue: 40 };
  // Letras a 70% de opacidade: a cor no ecrã já não é a cor declarada no CSS.
  const letters = blendOver({ red: 232, green: 249, blue: 247, alpha: 0.7 }, background);
  const letterPixel = { red: Math.round(letters.red), green: Math.round(letters.green), blue: Math.round(letters.blue) };
  const backgroundRow = Array.from({ length: 6 }, () => background);
  const letterRow = Array.from({ length: 6 }, () => letterPixel);
  const image = decodePng(createPng([backgroundRow, letterRow, letterRow, letterRow, backgroundRow]));
  const run = {
    rect: { left: 0, top: 0, right: 6, bottom: 5 },
    scale: 1,
    fontSize: 10,
    fontWeight: 400,
    disabled: false,
    color: "rgba(232, 249, 247, 0.7)",
  };

  const measurement = measureTextRun(image, run);
  assert.equal(measurement.passes, true);
  assert.ok(measurement.ratio > 7);
});

test("mede um texto e indica se passa", () => {
  const image = solidImage(4, 4, WHITE);
  const run = { rect: { left: 0, top: 0, right: 4, bottom: 4 }, scale: 1, fontSize: 10, fontWeight: 400, disabled: false };

  const grey = measureTextRun(image, { ...run, color: "rgb(150, 150, 150)" });
  assert.equal(grey.passes, false);
  assert.ok(grey.ratio < 4.5);

  assert.equal(measureTextRun(image, { ...run, color: "rgb(0, 0, 0)" }).passes, true);
  assert.equal(measureTextRun(image, { ...run, color: "rgb(150, 150, 150)", disabled: true }).passes, true);
});

test("faz falhar texto quase igual ao fundo em vez de o ignorar", () => {
  // #777 sobre #888: ~1.27:1. Todos os píxeis estão perto da cor do texto.
  const image = solidImage(4, 4, { red: 136, green: 136, blue: 136 });
  const run = { rect: { left: 0, top: 0, right: 4, bottom: 4 }, scale: 1, fontSize: 10, fontWeight: 400, color: "rgb(119, 119, 119)" };
  const measurement = measureTextRun(image, run);
  assert.equal(measurement.passes, false);
  assert.ok(measurement.ratio < 1.5);
});

test("ignora texto fora da captura", () => {
  const image = solidImage(2, 2, WHITE);
  const run = { rect: { left: 10, top: 10, right: 12, bottom: 12 }, scale: 1, fontSize: 10, fontWeight: 400, color: "rgb(0, 0, 0)" };
  assert.equal(measureTextRun(image, run), null);
});
