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
