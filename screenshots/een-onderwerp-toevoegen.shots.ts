import { expect, test } from "@playwright/test";
import {
  capture,
  drag,
  glideAndClick,
  glideAndZoom,
  login,
  open,
  record,
  withTemporaryIssue,
} from "./helpers.ts";

test("onderwerp-toevoegen", async ({ page }) => {
  await login(page, "ADMIN");
  await page.getByRole("link", { name: "Nieuw onderwerp toevoegen" }).click();
  await page.getByRole("button", { name: "Teken punt" }).click();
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

test("lijn-aanpassen", async ({ page }) => {
  await login(page, "ADMIN");
  await withTemporaryIssue(
    page,
    {
      title: "Voorbeeld: smal fietspad",
      description: "<p>Dit is een verzonnen onderwerp voor de handleiding.</p>",
      geometry: {
        type: "LineString",
        // De Horsterweg in Amersfoort, met opzet te grof: alleen begin en eind.
        coordinates: [
          [5.42361, 52.14762],
          [5.42804, 52.15272],
        ],
      },
    },
    async ({ id, slug }) => {
      await open(page, `/kaart/${slug}`);
      const edit = page.getByRole("button", { name: "Bewerken", exact: true });
      // De knop staat boven en onder het formulier.
      const save = page
        .getByRole("button", { name: "Opslaan", exact: true })
        .first();
      await expect(edit).toBeVisible();

      await record(page, "lijn-aanpassen", async () => {
        await glideAndClick(page, [640, 400], edit);
        await expect(save).toBeVisible();
        await page.waitForTimeout(800);
        // Eerst grof naar de weg, dan ingezoomd de bocht erin.
        await drag(page, [705, 96], [501, 450], [440, 365]);
        await glideAndZoom(page, [440, 365], [345, 520], "in");
        await drag(page, [345, 520], [451, 473], [403, 473]);
        await glideAndZoom(page, [403, 473], [345, 520], "out");
        await glideAndClick(page, [345, 520], save);
        await expect(save).toBeHidden();
      });

      // Begin en eind, plus de twee nieuwe punten.
      const saved = await (await page.request.get(`/api/issues/${id}`)).json();
      expect(saved.geometry.coordinates).toHaveLength(4);
    },
  );
});

test("webadres", async ({ page }) => {
  await login(page, "ADMIN");
  await page.getByRole("link", { name: "Nieuw onderwerp toevoegen" }).click();
  const title = page.locator(".v-input", {
    has: page.getByLabel("Titel", { exact: true }),
  });
  await title.getByRole("textbox").fill("Smalle fietsbrug");
  await expect(page.getByLabel("URL-deel")).toHaveValue("smalle-fietsbrug");
  await expect(page.getByText("Slug controleren")).toBeHidden();
  // Lezers zien het adres van hun eigen kaart, niet dat van deze testserver.
  await page.locator(".slug-input-prefix").evaluate((prefix) => {
    prefix.textContent = "https://plaatsnaam.kaart.fietsersbond.nl/kaart/";
  });
  await page.mouse.move(640, 5);
  await capture(page, "webadres", [title, page.locator(".slug-input")]);
});

test("tags-kiezen", async ({ page }) => {
  await login(page, "ADMIN");
  await open(page, "/kaart/voorbeeld-krappe-rotonde");
  await page.getByRole("button", { name: "Bewerken", exact: true }).click();
  const tags = page.locator(".v-input", {
    has: page.getByLabel("Tags", { exact: true }),
  });
  await tags.getByLabel("Tags", { exact: true }).press("ArrowDown");
  const options = page.getByRole("listbox");
  await expect(options).toBeVisible();
  await capture(page, "tags-kiezen", [tags, options]);
});
