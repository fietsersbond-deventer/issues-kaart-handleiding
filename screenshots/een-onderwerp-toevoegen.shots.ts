import { expect, test } from "@playwright/test";
import {
  capture,
  drag,
  glideAndClick,
  glideAndZoom,
  login,
  record,
  zoomToCity,
} from "./helpers.ts";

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

test("lijn-aanpassen", async ({ page }) => {
  await login(page, "admin");
  // Niet in seed.ts: dan zou de lijn ook op alle screenshots staan.
  const response = await page.request.post("/api/issues", {
    data: {
      title: "Voorbeeld: smal fietspad",
      description: "<p>Dit is een verzonnen onderwerp voor de handleiding.</p>",
      category_id: 5,
      geometry: {
        type: "LineString",
        // De Hanzeweg in Deventer, met opzet te grof: alleen begin en eind.
        coordinates: [
          [6.18065, 52.25507],
          [6.17681, 52.2497],
        ],
      },
    },
  });
  await expect(response).toBeOK();
  const { id, slug } = await response.json();

  try {
    await page.goto(`/kaart/${slug}`);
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
      await drag(page, [705, 96], [497, 453], [566, 440]);
      await glideAndZoom(page, [566, 440], [480, 620], "in");
      await drag(page, [480, 620], [442, 600], [520, 628]);
      await glideAndZoom(page, [520, 628], [480, 620], "out");
      await glideAndClick(page, [480, 620], save);
      await expect(save).toBeHidden();
    });

    // Begin en eind, plus de twee nieuwe punten.
    const saved = await (await page.request.get(`/api/issues/${id}`)).json();
    expect(saved.geometry.coordinates).toHaveLength(4);
  } finally {
    await page.request.delete(`/api/issues/${id}`);
  }
});

test("webadres", async ({ page }) => {
  await login(page, "admin");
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
  await login(page, "admin");
  await page.goto("/kaart/voorbeeld-1");
  await page.getByRole("button", { name: "Bewerken", exact: true }).click();
  const tags = page.locator(".v-input", {
    has: page.getByLabel("Tags", { exact: true }),
  });
  await tags.click();
  const options = page.getByRole("listbox");
  await expect(options).toBeVisible();
  await capture(page, "tags-kiezen", [tags, options]);
});
