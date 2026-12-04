#!/usr/bin/env node

// Mede o contraste real do texto da aplicação: abre cada página num browser, percorre-a com
// scroll, tira capturas e compara a cor de cada texto com a cor que está por trás dele no ecrã
// (já com vidro, brilhos e grelha). Ver .agents/policies/design-system.md.

import { chromium } from "playwright";
import { HELP, parseCheckContrastOptions } from "./check-contrast-options.mjs";
import { decodePng, measureTextRun } from "./contrast.mjs";

const THEME_LABELS = { light: "claro", dark: "escuro" };

// Tempo para os dados das APIs chegarem depois do carregamento.
const PAGE_SETTLE_MS = 2000;
const SCROLL_SETTLE_MS = 250;
const MAX_SCROLL_STEPS = 20;
const SCROLL_OVERLAP_PX = 80;

function exitWithError(message) {
  console.error(`Erro: ${message}`);
  process.exit(1);
}

function readOptions() {
  try {
    return parseCheckContrastOptions(process.argv.slice(2));
  } catch (error) {
    exitWithError(error instanceof Error ? error.message : String(error));
  }
}

// Corre dentro da página: devolve as linhas de texto visíveis no ecrã atual.
function collectVisibleTextRuns() {
  function isVisible(element) {
    for (let node = element; node && node !== document.documentElement; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.visibility === "hidden" || Number(style.opacity) === 0) return false;
      if (style.clipPath.includes("inset(50%") || style.clip === "rect(0px, 0px, 0px, 0px)") return false;
    }
    return true;
  }

  function describe(element) {
    const classes = typeof element.className === "string" ? element.className.trim().split(/\s+/).slice(0, 2) : [];
    return [element.tagName.toLowerCase(), ...classes.filter(Boolean)].join(".");
  }

  function toRun(element, text, rect, color) {
    const style = getComputedStyle(element);
    return {
      where: describe(element),
      text,
      rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
      pageTop: rect.top + scrollY,
      color,
      fontSize: parseFloat(style.fontSize),
      fontWeight: Number(style.fontWeight),
      disabled: Boolean(element.closest(":disabled, [aria-disabled='true']")),
    };
  }

  function isOnScreen(rect) {
    return rect.width >= 2 && rect.height >= 2 && rect.top >= 0 && rect.bottom <= innerHeight;
  }

  // Texto tapado, mesmo em parte, por outro elemento (por exemplo, a navegação fixa depois do
  // scroll) não conta: o fundo é lido no topo e na base da linha e aí veria o elemento da frente.
  function isFrontmostAt(element, x, y) {
    const topElement = document.elementFromPoint(x, y);
    return Boolean(topElement) && (element.contains(topElement) || topElement.contains(element));
  }

  function isUncovered(element, rect) {
    const centerX = (rect.left + rect.right) / 2;
    const pointsY = [rect.top + 1, (rect.top + rect.bottom) / 2, rect.bottom - 1];
    return pointsY.every((y) => isFrontmostAt(element, centerX, y));
  }

  const runs = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.trim();
    const element = node.parentElement;
    if (!text || !element || element.closest("script,style,noscript,svg") || !isVisible(element)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (!isOnScreen(rect) || !isUncovered(element, rect)) continue;
      runs.push(toRun(element, text.slice(0, 60), rect, getComputedStyle(element).color));
    }
  }
  for (const input of document.querySelectorAll("input[placeholder]")) {
    const rect = input.getBoundingClientRect();
    if (input.value || !isVisible(input) || !isOnScreen(rect) || !isUncovered(input, rect)) continue;
    runs.push(toRun(input, `placeholder: ${input.placeholder}`, rect, getComputedStyle(input, "::placeholder").color));
  }
  return runs;
}

function keepLowestRatio(results, run, measurement) {
  const key = `${run.where}|${run.text}|${Math.round(run.rect.left)}|${Math.round(run.pageTop)}`;
  const previous = results.get(key);
  if (!previous || measurement.ratio < previous.ratio) results.set(key, { ...run, ...measurement });
}

async function measureVisibleArea(page, viewport, results) {
  const image = decodePng(await page.screenshot({ type: "png" }));
  const scale = image.width / viewport.width;
  const runs = await page.evaluate(collectVisibleTextRuns);
  for (const run of runs) {
    const measurement = measureTextRun(image, { ...run, scale });
    if (measurement) keepLowestRatio(results, run, measurement);
  }
}

async function checkPage(page, url, viewport) {
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(PAGE_SETTLE_MS);

  const results = new Map();
  const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = viewport.height - SCROLL_OVERLAP_PX;
  for (let stepIndex = 0; stepIndex < MAX_SCROLL_STEPS; stepIndex += 1) {
    const scrollTop = stepIndex * step;
    await page.evaluate((top) => window.scrollTo(0, top), scrollTop);
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    await measureVisibleArea(page, viewport, results);
    if (scrollTop + viewport.height >= scrollHeight) break;
  }

  const measured = [...results.values()];
  const counted = measured.filter((result) => !result.disabled);
  return {
    count: measured.length,
    minimum: counted.reduce((lowest, result) => Math.min(lowest, result.ratio), Infinity),
    failures: measured.filter((result) => !result.passes).sort((a, b) => a.ratio - b.ratio),
  };
}

function formatRatio(ratio) {
  return Number.isFinite(ratio) ? ratio.toFixed(2) : "—";
}

function reportPage({ path, viewport, theme, report }) {
  const label = `${path} · ${viewport.width}×${viewport.height} · ${THEME_LABELS[theme]}`;
  const summary = `${report.count} textos, mínimo ${formatRatio(report.minimum)}`;
  if (report.failures.length === 0) {
    console.log(`✓ ${label} — ${summary}`);
    return;
  }

  console.log(`✗ ${label} — ${summary}, ${report.failures.length} abaixo do mínimo:`);
  for (const failure of report.failures) {
    console.log(`    ${formatRatio(failure.ratio)} < ${failure.required}  ${failure.where}  "${failure.text}"`);
  }
}

async function assertServerIsRunning(baseUrl) {
  try {
    await fetch(baseUrl, { signal: AbortSignal.timeout(10_000) });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    exitWithError(`A aplicação não responde em ${baseUrl} (${reason}). Arrancar primeiro com "pnpm dev".`);
  }
}

async function launchBrowser() {
  try {
    return await chromium.launch();
  } catch (error) {
    const reason = error instanceof Error ? error.message.split("\n")[0] : String(error);
    exitWithError(`Não foi possível abrir o Chromium (${reason}). Instalar com "pnpm exec playwright install chromium".`);
  }
}

async function checkThemeAndViewport({ browser, options, theme, viewport }) {
  // Os service workers ficam bloqueados para não servirem CSS antigo em cache.
  const context = await browser.newContext({ viewport, serviceWorkers: "block", colorScheme: theme });
  await context.addInitScript((savedTheme) => localStorage.setItem("metro-theme", savedTheme), theme);
  const page = await context.newPage();
  let failureCount = 0;
  try {
    for (const path of options.pages) {
      const report = await checkPage(page, new URL(path, options.baseUrl).href, viewport);
      reportPage({ path, viewport, theme, report });
      failureCount += report.failures.length;
    }
  } finally {
    await context.close();
  }
  return failureCount;
}

async function main() {
  const options = readOptions();
  if (options.help) {
    console.log(HELP);
    return;
  }

  await assertServerIsRunning(options.baseUrl);
  const browser = await launchBrowser();

  let failureCount = 0;
  try {
    for (const theme of options.themes) {
      for (const viewport of options.viewports) {
        failureCount += await checkThemeAndViewport({ browser, options, theme, viewport });
      }
    }
  } finally {
    await browser.close();
  }

  if (failureCount > 0) {
    console.log(`\n${failureCount} texto(s) abaixo do contraste mínimo.`);
    process.exit(1);
  }
  console.log("\nTodo o texto medido cumpre o contraste mínimo.");
}

await main();
