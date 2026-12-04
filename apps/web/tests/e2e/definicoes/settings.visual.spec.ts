import { expect, test } from "../fixtures/test";
import { expectNoHorizontalScroll } from "../helpers/layout";
import { COLOR_SCHEMES, useColorScheme, waitForStableRender } from "../helpers/visual";

test.describe("definições (aspeto)", () => {
  for (const colorScheme of COLOR_SCHEMES) {
    test(`definições, tema ${colorScheme}`, async ({ page }) => {
      await useColorScheme(page, colorScheme);
      await page.goto("/lisboa/definicoes");
      await expect(page.getByText("A atualizar…")).toBeHidden();
      await waitForStableRender(page);

      // O texto sobre o suporte de Web Push muda com o browser, por isso fica fora da comparação.
      await expect(page).toHaveScreenshot(`settings-${colorScheme}.png`, {
        fullPage: true,
        mask: [page.locator(".settings-message"), page.locator(".settings-status dd").first()],
      });
      await expectNoHorizontalScroll(page);
    });
  }
});
