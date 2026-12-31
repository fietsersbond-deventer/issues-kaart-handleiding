import { expect, test } from "@playwright/test";
import { capture, login } from "./helpers.ts";

test("tags-onderwerp", async ({ page }) => {
  await page.goto("/kaart/voorbeeld-4");
  const title = page.getByRole("heading", { name: /^Voorbeeld: lang wachten/ });
  const tag = page
    .getByRole("button", { name: "verkeerslicht", exact: true })
    .last();
  await expect(tag).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "tags-onderwerp", [
    title,
    tag,
    page.getByText("Dit is een verzonnen onderwerp"),
  ]);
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

test("tag-bewerken", async ({ page }) => {
  await login(page, "admin");
  await page.goto("/admin/tags");
  await page.getByRole("button", { name: "Nieuwe tag" }).click();
  // Niet opslaan: anders staat de tag ook op andere screenshots.
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Label", { exact: true }).fill("Schoolroute");
  await dialog
    .locator(".ql-editor")
    .fill("Route die veel leerlingen naar school fietsen.");
  await dialog.getByLabel("Zoek iconen").fill("school");
  await dialog.getByRole("button", { name: "mdi-school", exact: true }).click();
  await expect(dialog.getByText("mdi-school").first()).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "tag-bewerken", [
    dialog.getByLabel("Label", { exact: true }),
    dialog.locator(".description"),
  ]);
});
