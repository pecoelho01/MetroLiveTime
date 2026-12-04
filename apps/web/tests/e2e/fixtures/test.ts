import { test as base, type Page } from "@playwright/test";
import { mockMetroApi } from "./api-mocks";

/** Meio-dia em Lisboa (inverno, UTC+0), dentro do horário de serviço do metro. */
export const SERVICE_HOURS_INSTANT = new Date("2026-01-15T12:00:00Z");

interface E2eOptions {
  /** Os testes de fluidez desligam o relógio fixo para medirem o tempo real dos frames. */
  hasFixedClock: boolean;
}

/**
 * Teste base de todos os e2e: fixa o relógio e responde às APIs com dados fixos antes de cada teste.
 * As estimativas de horário e o texto "Atualizado HH:MM" dependem da hora, por isso o relógio é fixo por defeito.
 */
export const test = base.extend<E2eOptions & { stableEnvironment: void }>({
  hasFixedClock: [true, { option: true }],
  // O segundo argumento chama-se `provideFixture` (e não `use`) para o ESLint não o confundir com um hook do React.
  page: async ({ page }, provideFixture) => {
    waitForHydrationOnNavigation(page);
    await provideFixture(page);
  },
  stableEnvironment: [async ({ page, hasFixedClock }, provideFixture) => {
    if (hasFixedClock) await page.clock.setFixedTime(SERVICE_HOURS_INSTANT);
    await mockMetroApi(page);
    await provideFixture();
  }, { auto: true }],
});

/**
 * O React só liga os eventos depois de o JavaScript da página carregar (hidratação). Num runner lento, escrever
 * num campo antes disso perde o valor, porque o React repõe o estado inicial. Por isso, por defeito,
 * `goto` e `reload` esperam que a rede fique parada; um teste pode pedir outro `waitUntil`.
 */
function waitForHydrationOnNavigation(page: Page) {
  const navigateWithoutWaiting = page.goto.bind(page);
  const reloadWithoutWaiting = page.reload.bind(page);

  page.goto = (url, options) => navigateWithoutWaiting(url, { waitUntil: "networkidle", ...options });
  page.reload = (options) => reloadWithoutWaiting({ waitUntil: "networkidle", ...options });
}

export { expect } from "@playwright/test";
