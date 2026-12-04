import { mockInterruptedLines } from "../fixtures/api-mocks";
import { expect, test } from "../fixtures/test";
import { expectNoHorizontalScroll } from "../helpers/layout";
import { COLOR_SCHEMES, useColorScheme, waitForStableRender } from "../helpers/visual";

test.describe("estado das linhas (aspeto)", () => {
  for (const colorScheme of COLOR_SCHEMES) {
    test(`linhas operacionais, tema ${colorScheme}`, async ({ page }) => {
      await useColorScheme(page, colorScheme);
      await page.goto("/lisboa/linhas");
      await expect(page.getByText("Operacional").first()).toBeVisible();
      await waitForStableRender(page);

      await expect(page).toHaveScreenshot(`lines-operational-${colorScheme}.png`, { fullPage: true });
    });
  }

  test("linha com circulação interrompida", async ({ page }) => {
    await mockInterruptedLines(page, ["verde"]);
    await page.goto("/lisboa/linhas");
    await expect(page.getByText("Circulação interrompida")).toBeVisible();
    await waitForStableRender(page);

    await expect(page.locator(".line-status")).toHaveScreenshot("lines-disrupted.png");
  });

  test("cabe no ecrã sem scroll horizontal", async ({ page }) => {
    await page.goto("/lisboa/linhas");
    await waitForStableRender(page);

    await expectNoHorizontalScroll(page);
  });
});
