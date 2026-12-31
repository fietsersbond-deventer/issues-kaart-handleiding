import { expect, test } from "@playwright/test";
import { capture } from "./helpers.ts";

test("kaart-gefilterd", async ({ page }) => {
  await page.goto("/kaart");
  await page.getByRole("checkbox", { name: /Gevaarlijk/ }).click();
  await expect(
    page.getByRole("button", { name: /3 plekken op de kaart/ }),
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
  await page.goto("/kaart");
  await page.getByRole("checkbox", { name: /oversteek/ }).click();
  await expect(
    page.getByRole("button", { name: /4 plekken op de kaart/ }),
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
  await page.goto("/lijst");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Filter", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Gevaarlijk").click();
  await page.mouse.move(640, 5);
  await capture(page, "lijst-filteren", [dialog.locator(".v-card")]);
});
