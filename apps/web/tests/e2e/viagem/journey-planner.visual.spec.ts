import { expect, test } from "../fixtures/test";
import { destinationOptions, planJourneyToOceanario } from "../helpers/journey";
import { expectNoHorizontalScroll } from "../helpers/layout";
import { COLOR_SCHEMES, useColorScheme, waitForStableRender } from "../helpers/visual";

test.describe("planeador de viagem (aspeto)", () => {
  for (const colorScheme of COLOR_SCHEMES) {
    test(`viagem com transbordo, tema ${colorScheme}`, async ({ page }) => {
      await useColorScheme(page, colorScheme);
      await planJourneyToOceanario(page);
      await expect(page.locator(".journey-access")).toContainText("Saída principal");
      await waitForStableRender(page);

      await expect(page).toHaveScreenshot(`journey-result-${colorScheme}.png`, { fullPage: true });
      await expectNoHorizontalScroll(page);
    });
  }

  test("sugestões de destino", async ({ page }) => {
    await page.goto("/lisboa/viagem");
    await page.getByRole("combobox", { name: "Para onde vais?" }).fill("Oceanário");
    await expect(destinationOptions(page).getByRole("option", { name: /Oceanário de Lisboa/ })).toBeVisible();
    await waitForStableRender(page);

    await expect(page.locator(".journey-panel")).toHaveScreenshot("destination-suggestions.png");
  });
});
