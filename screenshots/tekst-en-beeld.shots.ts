import { expect, test } from "@playwright/test";
import { capture, login } from "./helpers.ts";

test("teksteditor", async ({ page }) => {
  await login(page, "admin");
  await page.goto("/kaart/voorbeeld-2");
  await page.getByRole("button", { name: "Bewerken", exact: true }).click();
  await page.getByRole("button", { name: "Volledig scherm bewerken" }).click();
  await expect(page.getByRole("dialog").locator(".ql-toolbar")).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "teksteditor");
});
