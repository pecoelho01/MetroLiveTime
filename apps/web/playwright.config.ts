import { defineConfig, devices } from "@playwright/test";

const E2E_PORT = 3100;
const E2E_BASE_URL = `http://127.0.0.1:${E2E_PORT}`;

// O sufixo do ficheiro decide em que dispositivos o teste corre (ver tests/e2e/README.md).
const INTERACTION_SPECS = /\.interaction\.spec\.ts$/;
const VISUAL_SPECS = /\.visual\.spec\.ts$/;
const INTERACTION_AND_VISUAL_SPECS = /\.(interaction|visual)\.spec\.ts$/;
const LOGIC_SPECS = /\.logic\.spec\.ts$/;
const PERF_SPECS = /\.perf\.spec\.ts$/;
// Testes com capturas de ecrã (tag @captura): só em `desktop` e `mobile`, para manter poucas capturas de referência.
const SCREENSHOT_TESTS = /@captura/;

const DESKTOP_VIEWPORT = { width: 1280, height: 800 };

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "./test-results/e2e",
  // As capturas de referência são geradas em Linux (imagem oficial do Playwright) e não dependem do SO local.
  snapshotPathTemplate: "{testDir}/{testFileDir}/__screenshots__/{testFileName}/{projectName}/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never", outputFolder: "playwright-report" }]]
    : [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  expect: {
    toHaveScreenshot: { animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.01 },
  },
  use: {
    baseURL: E2E_BASE_URL,
    locale: "pt-PT",
    timezoneId: "Europe/Lisbon",
    // O service worker interceta pedidos e impediria os mocks de page.route.
    serviceWorkers: "block",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "logic",
      testMatch: LOGIC_SPECS,
      use: { ...devices["Desktop Chrome"], viewport: DESKTOP_VIEWPORT },
    },
    {
      name: "desktop",
      testMatch: INTERACTION_AND_VISUAL_SPECS,
      use: { ...devices["Desktop Chrome"], viewport: DESKTOP_VIEWPORT },
    },
    {
      // Complemento em WebKit para apanhar diferenças do Safari no Mac.
      name: "desktop-safari",
      testMatch: INTERACTION_SPECS,
      use: { ...devices["Desktop Safari"], viewport: DESKTOP_VIEWPORT },
    },
    {
      name: "mobile",
      testMatch: INTERACTION_AND_VISUAL_SPECS,
      use: { ...devices["iPhone 13"] },
    },
    {
      // Largura mínima suportada (320 px): só as verificações de layout, a interação é igual à do mobile.
      name: "mobile-small",
      testMatch: VISUAL_SPECS,
      grepInvert: SCREENSHOT_TESTS,
      use: { ...devices["iPhone SE"] },
    },
    {
      // Complemento em Chromium para apanhar diferenças entre motores no toque.
      name: "mobile-android",
      testMatch: INTERACTION_SPECS,
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "ipad",
      testMatch: INTERACTION_AND_VISUAL_SPECS,
      grepInvert: SCREENSHOT_TESTS,
      use: { ...devices["iPad Mini"] },
    },
    {
      name: "perf-desktop",
      testMatch: PERF_SPECS,
      use: { ...devices["Desktop Chrome"], viewport: DESKTOP_VIEWPORT },
    },
    {
      // A limitação de CPU e rede usa o CDP, que só existe em Chromium.
      name: "perf-mobile",
      testMatch: PERF_SPECS,
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: `pnpm exec next start --hostname 127.0.0.1 --port ${E2E_PORT}`,
    url: E2E_BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
