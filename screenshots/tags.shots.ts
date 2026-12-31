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

test("tag-intern en tags-intern-onderwerp", async ({ page }) => {
  await login(page, "admin");
  // Niet in seed.ts: dan staan de tag en het onderwerp ook op andere screenshots.
  const created: string[] = [];
  const create = async (path: string, data: object) => {
    const response = await page.request.post(path, { data });
    await expect(response).toBeOK();
    const result = await response.json();
    created.unshift(`${path}/${result.id}`);
    return result;
  };

  try {
    await create("/api/tags", {
      tag: "nog-controleren",
      label: "Nog controleren",
      internal: true,
    });
    const { slug } = await create("/api/issues", {
      title: "Voorbeeld: onduidelijke voorrang",
      description: "<p>Dit is een verzonnen onderwerp voor de handleiding.</p>",
      category_id: 2,
      tags: ["oversteek", "nog-controleren"],
      geometry: { type: "Point", coordinates: [6.18, 52.25] },
    });

    await page.goto(`/kaart/${slug}`);
    const heading = page.getByRole("heading", {
      name: /^Voorbeeld: onduidelijke voorrang/,
    });
    await expect(heading).toBeVisible();
    await page.mouse.move(640, 5);
    await capture(page, "tags-intern-onderwerp", [
      heading,
      page.getByText("Dit is een verzonnen onderwerp"),
    ]);

    await page.goto("/admin/tags");
    await page
      .getByRole("button", { name: "nog-controleren bewerken" })
      .click();
    const field = (label: string) =>
      page.getByRole("dialog").locator(".v-input", {
        has: page.getByLabel(label, { exact: true }),
      });
    await expect(page.getByLabel("Alleen zichtbaar na inloggen")).toBeChecked();
    await page.mouse.move(640, 5);
    await capture(page, "tag-intern", [
      field("Label"),
      field("Alleen zichtbaar na inloggen"),
    ]);
  } finally {
    for (const path of created) await page.request.delete(path);
  }
});
