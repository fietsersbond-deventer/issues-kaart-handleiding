import { expect, test } from "@playwright/test";
import { capture, login, open } from "./helpers.ts";

test.beforeEach(async ({ page }) => {
  await login(page, "ADMIN");
});

test("beheer-tags", async ({ page }) => {
  await open(page, "/admin/tags");
  await expect(page.getByRole("button", { name: "Nieuwe tag" })).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "beheer-tags", [
    page.getByRole("link", { name: "Categorieën" }),
    page.getByRole("link", { name: "Gebruikers" }),
    page.getByRole("columnheader", { name: "Slug" }),
    page.getByRole("cell", { name: "verkeerslicht", exact: true }).last(),
  ]);
});

test("gebruiker-toevoegen", async ({ page }) => {
  await open(page, "/admin/users");
  await page.getByRole("button", { name: "Nieuwe gebruiker" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Gebruikersnaam").fill("carla@example.test");
  await dialog.getByLabel("Naam", { exact: true }).fill("Carla Voorbeeld");
  await page.mouse.move(640, 5);
  await capture(page, "gebruiker-toevoegen", [dialog.locator(".v-card")]);
});

test("categorie-aanpassen", async ({ page }) => {
  await open(page, "/admin/categories");
  await page
    .getByRole("row", { name: /Gevaarlijk/ })
    .getByRole("button")
    .first()
    .click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Categorie aanpassen")).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "categorie-aanpassen", [
    dialog.locator(".v-input", { has: page.getByLabel("Naam") }),
    dialog.locator(".description"),
    dialog.getByRole("heading", { name: "Kleur" }),
    dialog.locator(".v-color-picker"),
  ]);
});
