import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import {
  capture,
  drag,
  glideAndClick,
  login,
  open,
  record,
  withTemporaryIssue,
} from "./helpers.ts";

test("teksteditor", async ({ page }) => {
  // Hoog genoeg voor de hele foto met de tekst eronder.
  await page.setViewportSize({ width: 1280, height: 1400 });
  await login(page, "ADMIN");
  await open(page, "/kaart/voorbeeld-krappe-rotonde");
  await page.getByRole("button", { name: "Bewerken", exact: true }).click();
  await page.getByRole("button", { name: "Volledig scherm bewerken" }).click();
  await expect(page.getByRole("dialog").locator(".ql-toolbar")).toBeVisible();
  await page.mouse.move(640, 5);
  const dialog = page.getByRole("dialog");
  await capture(page, "teksteditor", [
    dialog.locator(".ql-toolbar .ql-formats").first(),
    dialog.locator(".ql-toolbar .ql-formats").last(),
    dialog.locator(".ql-editor img"),
    dialog.getByText("Dit is een verzonnen onderwerp"),
  ]);
});

test("opmaak", async ({ page }) => {
  await login(page, "ADMIN");
  // Smal: anders is de tekst op de site te klein.
  await page.setViewportSize({ width: 640, height: 900 });
  await open(page, "/kaart/voorbeeld-onoverzichtelijke-oversteek");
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
  await login(page, "ADMIN");
  await open(page, "/kaart/voorbeeld-krappe-rotonde");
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
  await login(page, "ADMIN");
  const photo = readFileSync(
    new URL("./fotos/fietspad.jpg", import.meta.url),
    "base64",
  );
  const text = "<p>Dit is een verzonnen onderwerp voor de handleiding.</p>";
  // Een eigen onderwerp: anders verdwijnt de foto uit de andere screenshots.
  await withTemporaryIssue(
    page,
    {
      title: "Voorbeeld: smal fietspad",
      description: `${text}<p><img src="data:image/jpeg;base64,${photo}"></p>`,
      geometry: { type: "Point", coordinates: [5.39, 52.155] },
    },
    async ({ id, slug }) => {
      await expect(
        await page.request.patch(`/api/issues/${id}`, {
          data: { description: text },
        }),
      ).toBeOK();
      await open(page, `/kaart/${slug}`);
      await page.getByRole("button", { name: "Bewerken", exact: true }).click();
      const removed = page.getByRole("region", { name: "Verwijderde foto's" });
      await expect(removed.getByRole("img")).toBeVisible();
      await capture(page, "verwijderde-foto", [removed]);
    },
  );
});

test("foto-vervagen", async ({ page }) => {
  await login(page, "ADMIN");
  const photo = readFileSync(
    new URL("./fotos/fietser.jpg", import.meta.url),
    "base64",
  );
  await withTemporaryIssue(
    page,
    {
      title: "Voorbeeld: breed fietspad",
      description: `<p><img src="data:image/jpeg;base64,${photo}"></p>`,
      geometry: { type: "Point", coordinates: [5.39, 52.155] },
    },
    async ({ id, slug }) => {
      const savedDescription = async () =>
        (await (await page.request.get(`/api/issues/${id}`)).json())
          .description as string;
      const original = await savedDescription();
      await open(page, `/kaart/${slug}`);
      await page.getByRole("button", { name: "Bewerken", exact: true }).click();
      const image = page.locator(".ql-editor img");
      await expect(image).toBeVisible();
      const dialog = page.getByRole("dialog");
      // De knop staat boven en onder het formulier.
      const save = page
        .getByRole("button", { name: "Opslaan", exact: true })
        .first();

      await record(page, "foto-vervagen", async () => {
        await glideAndClick(page, [640, 400], image);
        await page.waitForTimeout(800);
        const menuItem = page.getByText("Gezicht of kenteken vervagen");
        const { x, y } = (await image.boundingBox())!;
        await glideAndClick(page, [x + 250, y + 166], menuItem);
        await page.waitForTimeout(1500);

        // Het gezicht van de fietser, als deel van de breedte en de hoogte.
        const canvas = dialog.getByLabel("Foto om te vervagen");
        const box = (await canvas.boundingBox())!;
        const at = (left: number, top: number): [number, number] => [
          box.x + box.width * left,
          box.y + box.height * top,
        ];
        await drag(page, at(0.7, 0.6), at(0.421, 0.175), at(0.423, 0.225));
        await page.waitForTimeout(1000);
        const apply = dialog.getByRole("button", { name: "Toepassen" });
        const applyBox = (await apply.boundingBox())!;
        await glideAndClick(page, at(0.423, 0.225), apply);
        await expect(dialog).toBeHidden();
        await page.waitForTimeout(1200);
        await glideAndClick(page, [applyBox.x, applyBox.y], save);
        await expect(save).toBeHidden();
      });

      expect(await savedDescription()).not.toBe(original);
    },
  );
});
