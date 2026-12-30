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
  // Van de titel tot en met de knoppen, voor de eerste onderwerpen.
  await capture(page, "lijst", [
    page.getByRole("button", { name: "Selecteren", exact: true }),
    page.getByText("Voorbeeld: hobbelig fietspad"),
    page.getByText("Voorbeeld: veilige oversteek aangelegd"),
  ]);
});

test("lijst-selecteren en afdrukken", async ({ page }) => {
  await page.getByRole("button", { name: "Selecteren", exact: true }).click();
  // Het eerste vakje, in de kop van de tabel, selecteert de hele pagina.
  const checkboxes = page.getByRole("table").getByRole("checkbox");
  for (const row of [1, 2, 3]) await checkboxes.nth(row).click();
  await expect(page.getByText("3 geselecteerd")).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "lijst-selecteren", [
    page.getByText("3 geselecteerd"),
    checkboxes.nth(4),
    page.getByText("Voorbeeld: veilige oversteek aangelegd"),
    page.getByRole("button", { name: "Selectie wissen" }),
  ]);

  await page.getByRole("button", { name: "Afdrukken", exact: true }).click();
  await page.getByText("Categorie", { exact: true }).first().click();
  await page.getByText("Notities", { exact: true }).first().click();
  await page.mouse.move(640, 5);
  await capture(page, "afdrukken", [
    page.getByText("Terug naar de lijst"),
    page.locator(".print-table"),
  ]);
});

test("lijst-filteren", async ({ page }) => {
  await page.getByRole("button", { name: "Filter", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Gevaarlijk").click();
  await page.mouse.move(640, 5);
  await capture(page, "lijst-filteren", [dialog.locator(".v-card")]);
});
