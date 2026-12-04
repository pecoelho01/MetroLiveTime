import type { Page } from "@playwright/test";

/**
 * Marca os testes que comparam capturas de ecrã. Só correm nos projetos `desktop` e `mobile`, no tema claro,
 * para manter poucas capturas de referência; as verificações de layout correm em todos os dispositivos.
 */
export const SCREENSHOT_TAG = "@captura";

/** Espera que as fontes e as imagens acima da dobra estejam carregadas, para a captura não variar. */
export async function waitForStableRender(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}
