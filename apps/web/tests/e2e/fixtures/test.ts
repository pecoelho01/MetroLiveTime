import { test as base } from "@playwright/test";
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
  stableEnvironment: [async ({ page, hasFixedClock }, use) => {
    if (hasFixedClock) await page.clock.setFixedTime(SERVICE_HOURS_INSTANT);
    await mockMetroApi(page);
    await use();
  }, { auto: true }],
});

export { expect } from "@playwright/test";
