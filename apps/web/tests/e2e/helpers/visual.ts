import type { Page } from "@playwright/test";

export const COLOR_SCHEMES = ["light", "dark"] as const;
export type ColorScheme = (typeof COLOR_SCHEMES)[number];

/** O tema inicial segue prefers-color-scheme quando não há preferência guardada no localStorage. */
export async function useColorScheme(page: Page, colorScheme: ColorScheme) {
  await page.emulateMedia({ colorScheme });
}

/** Espera que as fontes e as imagens acima da dobra estejam carregadas, para a captura não variar. */
export async function waitForStableRender(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}
