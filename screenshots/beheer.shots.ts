import { expect, test } from "@playwright/test";
import { capture, login } from "./helpers.ts";

test.beforeEach(async ({ page }) => {
  await login(page, "admin");
});

test("beheer-tags", async ({ page }) => {
  await page.goto("/admin/tags");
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
  await page.goto("/admin/users");
  await page.getByRole("button", { name: "Nieuwe gebruiker" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Gebruikersnaam").fill("carla@example.test");
  await dialog.getByLabel("Naam", { exact: true }).fill("Carla Voorbeeld");
  await page.mouse.move(640, 5);
  await capture(page, "gebruiker-toevoegen", [dialog.locator(".v-card")]);
});

test("categorie-aanpassen", async ({ page }) => {
  await page.goto("/admin/categories");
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

test("importeren", async ({ page }) => {
  const places = [
    ["Kruising zonder verkeerslicht", "Gevaarlijk", [6.17, 52.25]],
    ["Donker fietspad", "Verlichting", [6.18, 52.26]],
    ["Te weinig fietsenrekken", "Wens", [6.16, 52.25]],
  ] as const;
  const features = places.map(([naam, soort, coordinates]) => ({
    type: "Feature",
    properties: { naam, soort },
    geometry: { type: "Point", coordinates },
  }));
  await page.goto("/admin/import");
  // Eerder kiest de pagina het bestand niet: het script is dan nog niet geladen.
  await page.waitForLoadState("networkidle");
  await page.locator("input[type=file]").setInputFiles({
    name: "voorbeeld.geojson",
    mimeType: "application/geo+json",
    buffer: Buffer.from(
      JSON.stringify({ type: "FeatureCollection", features }),
    ),
  });
  await page.getByRole("button", { name: "Volgende" }).click();
  await page.getByLabel("Gegevensveld voor categorie").click({ force: true });
  await page.getByRole("option", { name: "soort" }).click();
  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(page.getByText("Koppel elke waarde")).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "importeren", [
    page.getByRole("heading", { name: "Importeren" }),
    page.locator(".v-stepper"),
  ]);
});
