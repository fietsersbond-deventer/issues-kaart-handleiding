import { expect, test } from "@playwright/test";
import { capture, open } from "./helpers.ts";

test("kaart-zoeken", async ({ page }) => {
  await open(page, "/kaart");
  await page.getByRole("button", { name: "Zoeken" }).click();
  const field = page.locator(".c-gazetteer");
  // Met de plaatsnaam erbij: de voorbeeldsite zoekt in heel Nederland.
  await field.getByRole("textbox").pressSequentially("park amersfoort");
  const results = page.locator(".c-search-results");
  await expect(results.getByText("Locaties")).toBeVisible();
  // Bij een resultaat onder de muis hoort een kaartje met de plek.
  await results.getByRole("listitem").first().hover();
  const preview = page.locator(".v-menu .ol-viewport");
  await expect(preview).toBeVisible();
  await capture(page, "kaart-zoeken", [field, results, preview]);
});

test("kaart-gefilterd", async ({ page }) => {
  await open(page, "/kaart");
  await page.getByRole("checkbox", { name: /Gevaarlijk/ }).click();
  await expect(
    page.getByRole("button", { name: /\d+ plekken op de kaart/ }),
  ).toBeVisible();
  // De muis weg van de legenda, anders blijft de rij gemarkeerd.
  await page.mouse.move(640, 5);
  await capture(
    page,
    "kaart-gefilterd",
    [page.locator(".map-main .ol-viewport").first()],
    0,
  );
});

test("tags-filteren", async ({ page }) => {
  await open(page, "/kaart");
  await page.getByRole("checkbox", { name: /oversteek/ }).click();
  await expect(
    page.getByRole("button", { name: /\d+ plekken op de kaart/ }),
  ).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(
    page,
    "tags-filteren",
    [page.locator(".map-main .ol-viewport").first()],
    0,
  );
});

test("lijst-filteren", async ({ page }) => {
  await open(page, "/lijst");
  await page.getByRole("button", { name: "Filter", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Gevaarlijk").click();
  await page.mouse.move(640, 5);
  await capture(page, "lijst-filteren", [dialog.locator(".v-card")]);
});
