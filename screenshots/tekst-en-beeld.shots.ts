import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { capture, login } from "./helpers.ts";

test("teksteditor", async ({ page }) => {
  // Hoog genoeg om de hele foto te tonen.
  await page.setViewportSize({ width: 1280, height: 1100 });
  await login(page, "admin");
  await page.goto("/kaart/voorbeeld-2");
  await page.getByRole("button", { name: "Bewerken", exact: true }).click();
  await page.getByRole("button", { name: "Volledig scherm bewerken" }).click();
  await expect(page.getByRole("dialog").locator(".ql-toolbar")).toBeVisible();
  await page.mouse.move(640, 5);
  const dialog = page.getByRole("dialog");
  await capture(page, "teksteditor", [
    dialog.locator(".ql-toolbar .ql-formats").first(),
    dialog.locator(".ql-toolbar .ql-formats").last(),
    dialog.locator(".ql-editor img"),
  ]);
});

test("opmaak", async ({ page }) => {
  await login(page, "admin");
  // Smal: anders is de tekst op de site te klein.
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto("/kaart/voorbeeld-1");
  await page.getByRole("button", { name: "Bewerken", exact: true }).click();
  await page.getByRole("button", { name: "Volledig scherm bewerken" }).click();
  const dialog = page.getByRole("dialog");
  const editor = dialog.locator(".ql-editor");
  const press = (button: string) =>
    dialog.locator(`.ql-toolbar ${button}`).click();
  const type = (text: string) => page.keyboard.type(text);
  const line = (text: string) => type(`${text}\n`);
  const heading = async (level: number) => {
    await press(".ql-header .ql-picker-label");
    await press(`.ql-header .ql-picker-item[data-value="${level}"]`);
    await line(`Heading ${level}`);
  };
  /** Twee punten met daartussen een ingesprongen punt. */
  const list = async (kind: string, name: string) => {
    await press(`.ql-list[value="${kind}"]`);
    await line(name);
    await press('.ql-indent[value="+1"]');
    await line("Ingesprongen punt");
    await press('.ql-indent[value="-1"]');
    await line("Volgende punt");
  };

  // Het onderwerp wordt niet opgeslagen.
  await editor.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  for (const level of [2, 3, 4]) await heading(level);
  await type("Gewone tekst (Normal), met ");
  await press(".ql-bold");
  await type("vet");
  await press(".ql-bold");
  await type(" en ");
  await press(".ql-italic");
  await type("cursief");
  await press(".ql-italic");
  await line(".");
  await list("ordered", "Lijst met nummers");
  await list("bullet", "Lijst met opsommingstekens");
  await list("check", "Lijst met vakjes");
  // Weg met het lege vakje onderaan.
  await page.keyboard.press("Backspace");
  // Het vakje staat links in de regel.
  await editor
    .getByText("Lijst met vakjes")
    .click({ position: { x: 10, y: 9 } });
  await expect(editor.locator('[data-list="checked"]')).toHaveCount(1);
  await page.mouse.move(640, 5);
  await capture(page, "opmaak", [
    dialog.locator(".ql-toolbar"),
    editor.getByText("Volgende punt").last(),
  ]);
});

test("link-toevoegen en street-view", async ({ page }) => {
  await login(page, "admin");
  await page.goto("/kaart/voorbeeld-2");
  await page.getByRole("button", { name: "Bewerken", exact: true }).click();
  const dialog = page.getByRole("dialog");

  await page.locator(".edit-form .ql-link").click();
  await dialog.getByRole("textbox").fill("oversteek");
  await expect(dialog.getByRole("listitem").first()).toBeVisible();
  await capture(page, "link-toevoegen", [dialog.locator(".v-card")]);
  await dialog.getByRole("button", { name: "Annuleren" }).click();

  // Zonder voorbeeld: beelden van Google horen niet in deze repo.
  await page.getByRole("button", { name: "Street View toevoegen" }).click();
  await dialog
    .getByLabel("Street View link")
    .fill("https://maps.app.goo.gl/voorbeeld");
  await capture(page, "street-view", [dialog.locator(".v-card")]);
});

test("verwijderde-foto", async ({ page }) => {
  // Hoog genoeg voor het hele formulier.
  await page.setViewportSize({ width: 1280, height: 1400 });
  await login(page, "admin");
  const photo = readFileSync(
    new URL("./fotos/fietspad.jpg", import.meta.url),
    "base64",
  );
  const text = "<p>Dit is een verzonnen onderwerp voor de handleiding.</p>";
  // Een eigen onderwerp: anders verdwijnt de foto uit de andere screenshots.
  const response = await page.request.post("/api/issues", {
    data: {
      title: "Voorbeeld: smal fietspad",
      description: `${text}<p><img src="data:image/jpeg;base64,${photo}"></p>`,
      category_id: 5,
      geometry: { type: "Point", coordinates: [6.18, 52.255] },
    },
  });
  await expect(response).toBeOK();
  const { id, slug } = await response.json();

  try {
    await expect(
      await page.request.patch(`/api/issues/${id}`, {
        data: { description: text },
      }),
    ).toBeOK();
    await page.goto(`/kaart/${slug}`);
    await page.getByRole("button", { name: "Bewerken", exact: true }).click();
    const removed = page.getByRole("region", { name: "Verwijderde foto's" });
    await expect(removed.getByRole("img")).toBeVisible();
    await capture(page, "verwijderde-foto", [removed]);
  } finally {
    await page.request.delete(`/api/issues/${id}`);
  }
});
