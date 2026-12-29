import { expect, test } from "@playwright/test";
import { capture, login } from "./helpers.ts";

test("slotje", async ({ page, browser, baseURL }) => {
  const context = await browser.newContext({ baseURL });
  const colleague = await context.newPage();
  await login(colleague, "user");
  await colleague.goto("/kaart/voorbeeld-2");
  await colleague
    .getByRole("button", { name: "Bewerken", exact: true })
    .click();

  await login(page, "admin");
  await page.goto("/lijst");
  await page.getByRole("button", { name: /bewerkt door Bram/ }).hover();
  await expect(page.getByText("wordt momenteel bewerkt door")).toBeVisible();
  await capture(page, "slotje");
  await context.close();
});

test("opmerkingen", async ({ page }) => {
  await login(page, "admin");
  await page.goto("/kaart/voorbeeld-2");
  await page
    .getByRole("heading", { name: "Plaats een opmerking" })
    .scrollIntoViewIfNeeded();
  await page.mouse.move(640, 5);
  await capture(page, "opmerkingen");
});
