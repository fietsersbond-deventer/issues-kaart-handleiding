import { expect, test } from "@playwright/test";
import { capture, login, zoomToCity } from "./helpers.ts";

test("onderwerp-toevoegen", async ({ page }) => {
  await login(page, "admin");
  await page.getByRole("link", { name: "Nieuw onderwerp toevoegen" }).click();
  await page.getByRole("button", { name: "Teken punt" }).click();
  await zoomToCity(page);
  await page.mouse.click(540, 540);
  await expect(page.getByText("Voeg een locatie toe op de kaart")).toBeHidden();
  await page.getByLabel("Titel", { exact: true }).fill("Smalle fietsbrug");
  await page
    .locator(".edit-form .ql-editor")
    .fill("De brug is te smal om elkaar veilig te passeren.");
  await expect(page.getByText("Slug controleren")).toBeHidden();
  await page.mouse.move(640, 5);
  await capture(page, "onderwerp-toevoegen");
});
