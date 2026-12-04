import { expect, test } from "../fixtures/test";
import { expectNoHorizontalScroll } from "../helpers/layout";
import { COLOR_SCHEMES, useColorScheme, waitForStableRender } from "../helpers/visual";

const MARQUES_DE_POMBAL_PATH = "/lisboa/estacoes/marques-de-pombal";

test.describe("detalhes da estação (aspeto)", () => {
  for (const colorScheme of COLOR_SCHEMES) {
    test(`acessibilidade com elevador avariado, tema ${colorScheme}`, async ({ page }) => {
      await useColorScheme(page, colorScheme);
      await page.goto(MARQUES_DE_POMBAL_PATH);
      await page.getByRole("tab", { name: "Acessibilidade" }).click();
      await expect(page.locator(".elevator-equipment__row").first()).toBeVisible();
      await waitForStableRender(page);

      await expect(page.locator(".station-details")).toHaveScreenshot(`accessibility-${colorScheme}.png`);
    });
  }

  test("separador de localização", async ({ page }) => {
    await page.goto(MARQUES_DE_POMBAL_PATH);
    await page.getByRole("tab", { name: "Localização" }).click();
    await waitForStableRender(page);

    // O conteúdo do iframe do Google Maps é bloqueado nos testes; a captura valida a moldura e o link.
    await expect(page.locator(".station-details")).toHaveScreenshot("location.png");
    await expectNoHorizontalScroll(page);
  });
});
