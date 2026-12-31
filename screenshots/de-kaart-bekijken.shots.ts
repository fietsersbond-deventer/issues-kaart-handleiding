import { expect, test } from "@playwright/test";
import { capture, zoomToCity } from "./helpers.ts";

test("kaart-overzicht", async ({ page }) => {
  await page.goto("/kaart");
  await expect(page.getByRole("checkbox", { name: /Wens/ })).toBeVisible();
  await zoomToCity(page);
  // Eerst naar een lege plek op de kaart, anders blijft de tooltip staan.
  await page.mouse.move(400, 750);
  await page.mouse.move(640, 5);
  await capture(page, "kaart-overzicht");
});

test("kaart-lagen", async ({ page }) => {
  await page.goto("/kaart");
  await zoomToCity(page);
  await page.getByRole("button", { name: "Kaartlaag Fietsongeval" }).click();
  await page.mouse.move(640, 5);
  await capture(
    page,
    "kaart-lagen",
    [page.locator(".map-main .ol-viewport").first()],
    0,
  );
});

test("kaart-telefoon", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/kaart");
  await capture(page, "kaart-telefoon");
});
