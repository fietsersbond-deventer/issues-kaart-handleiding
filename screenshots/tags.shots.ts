import { expect, test } from "@playwright/test";
import { capture, login, open } from "./helpers.ts";

test("tags-onderwerp", async ({ page }) => {
  await open(page, "/kaart/voorbeeld-lang-wachten-bij-het-verkeerslicht");
  const title = page.getByRole("heading", { name: /^Voorbeeld: lang wachten/ });
  const tag = page
    .getByRole("button", { name: "verkeerslicht", exact: true })
    .last();
  await expect(tag).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "tags-onderwerp", [
    title,
    tag,
    page.getByText("Fietsers wachten hier"),
    page.getByText("Dit is een verzonnen onderwerp"),
  ]);
});

test("tag-bewerken", async ({ page }) => {
  await login(page, "ADMIN");
  await open(page, "/admin/tags");
  await page.getByRole("button", { name: "Nieuwe tag" }).click();
  // Niet opslaan: anders staat de tag ook op andere screenshots.
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Label", { exact: true }).fill("Bushalte");
  await dialog
    .locator(".ql-editor")
    .fill("Plekken waar fietsers langs een bushalte rijden.");
  await dialog.getByLabel("Zoek iconen").fill("bus");
  await dialog.getByRole("button", { name: "mdi-bus", exact: true }).click();
  await expect(dialog.getByText("mdi-bus").first()).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "tag-bewerken", [
    dialog.getByLabel("Label", { exact: true }),
    dialog.locator(".description"),
  ]);
});
