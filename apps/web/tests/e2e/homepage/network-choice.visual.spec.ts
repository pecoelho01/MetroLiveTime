import { expect, test } from "../fixtures/test";
import { expectNoHorizontalScroll, expectTargetsOfMinimumSize } from "../helpers/layout";
import { COLOR_SCHEMES, useColorScheme, waitForStableRender } from "../helpers/visual";

test.describe("escolha da rede (aspeto)", () => {
  for (const colorScheme of COLOR_SCHEMES) {
    test(`tema ${colorScheme}`, async ({ page }) => {
      await useColorScheme(page, colorScheme);
      await page.goto("/");
      await waitForStableRender(page);

      await expect(page).toHaveScreenshot(`network-choice-${colorScheme}.png`, { fullPage: true });
    });
  }

  test("cabe no ecrã sem scroll horizontal", async ({ page }) => {
    await page.goto("/");

    await expectNoHorizontalScroll(page);
  });

  test("alvos com o tamanho mínimo", async ({ page, isMobile }) => {
    await page.goto("/");

    await expectTargetsOfMinimumSize(page.locator("#networkChoice"), isMobile);
  });
});
