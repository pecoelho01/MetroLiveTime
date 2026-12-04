import type { Locator, Page } from "@playwright/test";

/** O centro do link inclui o nome da estação; o clique tem de cair no círculo da estação. */
export function stationHitArea(page: Page, stationName: string): Locator {
  return page.getByRole("link", { name: `Ver tempos de ${stationName}` }).locator(".map-hitbox");
}

/** Abre os detalhes pelo teclado, que funciona em todos os browsers (o clique com rato tem uma falha conhecida). */
export async function openTrainDetailsWithKeyboard(page: Page) {
  await page.getByRole("button", { name: "Amarela, sentido Odivelas" }).first().focus();
  await page.keyboard.press("Enter");
}
