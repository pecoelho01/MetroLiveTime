import { expect, test } from "../fixtures/test";
import { openTrainDetailsWithKeyboard } from "../helpers/map";
import { expectNoHorizontalScroll } from "../helpers/layout";
import { COLOR_SCHEMES, useColorScheme, waitForStableRender } from "../helpers/visual";

test.describe("mapa da rede (aspeto)", () => {
  for (const colorScheme of COLOR_SCHEMES) {
    test(`mapa com comboios, tema ${colorScheme}`, async ({ page }) => {
      await useColorScheme(page, colorScheme);
      await page.goto("/lisboa/mapa");
      await expect(page.getByText("12 comboios visíveis")).toBeVisible();
      await waitForStableRender(page);

      // Sem fullPage: o SVG do mapa fica cortado nas capturas de página inteira. Os mosaicos do OpenStreetMap
      // são pedidos externos e ficam bloqueados, por isso o fundo do mapa aparece liso.
      await expect(page).toHaveScreenshot(`map-${colorScheme}.png`);
    });
  }

  test("detalhes de um comboio", async ({ page }) => {
    await page.goto("/lisboa/mapa");
    await openTrainDetailsWithKeyboard(page);
    await waitForStableRender(page);

    await expect(page.locator(".network-map")).toHaveScreenshot("map-train-details.png");
  });

  test("cabe no ecrã sem scroll horizontal", async ({ page }) => {
    await page.goto("/lisboa/mapa");
    await waitForStableRender(page);

    await expectNoHorizontalScroll(page);
  });
});
