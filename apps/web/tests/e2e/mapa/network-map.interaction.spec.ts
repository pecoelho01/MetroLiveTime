import { expect, test } from "../fixtures/test";
import { openTrainDetailsWithKeyboard, stationHitArea } from "../helpers/map";

test.describe("mapa da rede", () => {
  test("filtra os comboios por linha", async ({ page }) => {
    await page.goto("/lisboa/mapa");
    const filters = page.locator(".network-map__filters");
    await expect(page.getByText("12 comboios visíveis")).toBeVisible();

    await filters.getByRole("button", { name: "Azul" }).click();

    await expect(filters.getByRole("button", { name: "Azul" })).toHaveAttribute("aria-pressed", "true");
    await expect(filters.getByRole("button", { name: "Todos" })).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByText("6 comboios visíveis")).toBeVisible();
  });

  test("aumenta e diminui o zoom dentro dos limites", async ({ page }) => {
    await page.goto("/lisboa/mapa");
    const mapDiagram = page.locator(".network-map__svg");
    await expect(mapDiagram).toBeVisible();
    const initialWidth = (await mapDiagram.boundingBox())?.width ?? 0;

    await page.getByRole("button", { name: "Aumentar zoom" }).click();
    await expect.poll(async () => (await mapDiagram.boundingBox())?.width ?? 0).toBeGreaterThan(initialWidth);

    await page.getByRole("button", { name: "Diminuir zoom" }).click();
    await page.getByRole("button", { name: "Diminuir zoom" }).click();
    await expect(page.getByRole("button", { name: "Diminuir zoom" })).toBeDisabled();
  });

  test("mostra e fecha os detalhes de um comboio com o teclado", async ({ page }) => {
    await page.goto("/lisboa/mapa");

    await openTrainDetailsWithKeyboard(page);
    const trainDetails = page.locator(".live-train-details");
    await expect(trainDetails).toContainText("Amarela");
    await expect(trainDetails).toContainText("Odivelas");

    await page.getByRole("button", { name: "Fechar detalhes" }).click();
    await expect(trainDetails).toBeHidden();
  });

  test("abre os tempos de uma estação com o teclado", async ({ page }) => {
    await page.goto("/lisboa/mapa");

    await page.getByRole("link", { name: "Ver tempos de Alameda" }).focus();
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/lisboa\/estacoes\/alameda$/);
  });

  test.describe("com o rato ou o toque", () => {
    // Falha conhecida: useMapPanAndZoom chama setPointerCapture no pointerdown, por isso o click é entregue
    // ao contentor do mapa e não à estação nem ao comboio (#104, corrigido no PR #103). Quando for integrado,
    // retirar este test.fail e atualizar os testes ao novo comportamento (tocar numa estação abre uma folha).
    test.fail(true, "Cliques em estações e comboios do mapa não chegam ao elemento (pointer capture).");

    test("abre os detalhes de um comboio", async ({ page }) => {
      await page.goto("/lisboa/mapa");

      await page.getByRole("button", { name: "Amarela, sentido Odivelas" }).last().click();

      await expect(page.locator(".live-train-details")).toBeVisible({ timeout: 2000 });
    });

    test("abre os tempos de uma estação", async ({ page }) => {
      await page.goto("/lisboa/mapa");

      await stationHitArea(page, "Alameda").click();

      await expect(page).toHaveURL(/\/lisboa\/estacoes\/alameda$/, { timeout: 2000 });
    });
  });
});
