import { expect, test } from "@playwright/test";
import { capture, login } from "./helpers.ts";

test.beforeEach(async ({ page }) => {
  await login(page, "admin");
  await page.goto("/lijst");
  await expect(
    page.getByRole("button", { name: "Selecteren", exact: true }),
  ).toBeVisible();
});

test("lijst", async ({ page }) => {
  await page.mouse.move(640, 5);
  await capture(page, "lijst");
});

test("lijst-selecteren en afdrukken", async ({ page }) => {
  await page.getByRole("button", { name: "Selecteren", exact: true }).click();
  // Het eerste vakje, in de kop van de tabel, selecteert de hele pagina.
  const checkboxes = page.getByRole("table").getByRole("checkbox");
  for (const row of [1, 2, 3]) await checkboxes.nth(row).click();
  await expect(page.getByText("3 geselecteerd")).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "lijst-selecteren");

  await page.getByRole("button", { name: "Afdrukken", exact: true }).click();
  await page.getByText("Categorie", { exact: true }).first().click();
  await page.getByText("Notities", { exact: true }).first().click();
  await page.mouse.move(640, 5);
  await capture(page, "afdrukken");
});
