import { expect, test } from "@playwright/test";
import { capture, login } from "./helpers.ts";

test.beforeEach(async ({ page }) => {
  await login(page, "admin");
});

test("beheer-tags", async ({ page }) => {
  await page.goto("/admin/tags");
  await expect(page.getByRole("button", { name: "Nieuwe tag" })).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "beheer-tags");
});

test("gebruiker-toevoegen", async ({ page }) => {
  await page.goto("/admin/users");
  await page.getByRole("button", { name: "Nieuwe gebruiker" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Gebruikersnaam").fill("carla@example.test");
  await dialog.getByLabel("Naam", { exact: true }).fill("Carla Voorbeeld");
  await page.mouse.move(640, 5);
  await capture(page, "gebruiker-toevoegen");
});
