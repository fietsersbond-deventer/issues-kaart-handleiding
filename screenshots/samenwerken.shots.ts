import { expect, test } from "@playwright/test";
import { capture, login, open } from "./helpers.ts";

test("slotje", async ({ page, browser, baseURL }) => {
  const context = await browser.newContext({ baseURL });
  const colleague = await context.newPage();
  await login(colleague, "USER");
  await open(colleague, "/kaart/voorbeeld-krappe-rotonde");
  await colleague
    .getByRole("button", { name: "Bewerken", exact: true })
    .click();

  await login(page, "ADMIN");
  await open(page, "/lijst");
  await page.getByRole("button", { name: /bewerkt door Bram/ }).hover();
  const tooltip = page.getByText("wordt momenteel bewerkt door");
  await expect(tooltip).toBeVisible();
  const row = page.getByRole("row", { name: /krappe rotonde/ });
  await capture(page, "slotje", [
    row.locator(".v-chip").first(),
    row.getByRole("button").last(),
    tooltip,
  ]);
  await context.close();
});

test("opmerkingen", async ({ page }) => {
  // Hoog genoeg voor alle opmerkingen onder het onderwerp.
  await page.setViewportSize({ width: 1280, height: 1600 });
  await login(page, "ADMIN");
  await open(page, "/kaart/voorbeeld-krappe-rotonde");
  await page.mouse.move(640, 5);
  await capture(page, "opmerkingen", [
    page.getByRole("region", { name: "Opmerkingen" }),
  ]);
});
