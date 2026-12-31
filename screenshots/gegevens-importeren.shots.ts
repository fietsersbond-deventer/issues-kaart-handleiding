import { expect, test, type Page } from "@playwright/test";
import { capture, login } from "./helpers.ts";

type Placemark = [
  title: string,
  kind: string,
  longitude: number,
  latitude: number,
];

/** Een laag zoals in een export uit Google My Maps; de kleur staat in de naam van de stijl. */
function layer(name: string, color: string, placemarks: Placemark[]) {
  const objects = placemarks.map(
    ([title, kind, longitude, latitude]) => `<Placemark>
      <name>${title}</name>
      <description><![CDATA[Een verzonnen voorbeeld.<br><img src="https://example.test/${longitude}.jpg">]]></description>
      <styleUrl>#icon-1899-${color}</styleUrl>
      <ExtendedData>
        <Data name="soort"><value>${kind}</value></Data>
        <Data name="wegbeheerder"><value>Gemeente</value></Data>
      </ExtendedData>
      <Point><coordinates>${longitude},${latitude},0</coordinates></Point>
    </Placemark>`,
  );
  return `<Folder><name>${name}</name>${objects.join("")}</Folder>`;
}

const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document>
${layer("Knelpunten", "FF5252", [
  ["Kruising zonder verkeerslicht", "Oversteek", 6.17, 52.25],
  ["Drukke oversteek", "Oversteek", 6.19, 52.25],
  ["Te weinig fietsenrekken", "Stalling", 6.16, 52.25],
])}
${layer("Wensen", "FFEA00", [
  ["Overdekte stalling", "Stalling", 6.15, 52.26],
  ["Zebrapad", "Oversteek", 6.18, 52.26],
])}
${layer("Schoolroutes", "0288D1", [["Route naar school", "Oversteek", 6.2, 52.26]])}
</Document></kml>`;

async function captureImport(page: Page, name: string) {
  await page.mouse.move(640, 5);
  await capture(page, name, [
    page.getByRole("heading", { name: "Importeren", exact: true }),
    page.locator(".v-stepper"),
  ]);
}

async function select(page: Page, label: string, option: string) {
  await page.getByLabel(label).click({ force: true });
  const choice = page.getByRole("option", { name: option, exact: true });
  await choice.click();
  // Anders staat de volgende lijst open terwijl deze nog dichtklapt.
  await expect(choice).toBeHidden();
}

test("importeren", async ({ page }) => {
  // Hoog genoeg voor alle instellingen, en smal: anders is de tekst op de site te klein.
  await page.setViewportSize({ width: 920, height: 1300 });
  // Er wordt niets echt opgeslagen: anders staan de onderwerpen ook op de andere screenshots.
  await page.route("**/api/admin/import/image", (route) =>
    route.fulfill({ json: { ref: "import-image:voorbeeld" } }),
  );
  await page.route("**/api/admin/import", (route) =>
    route.fulfill({
      json: {
        issues: 6,
        categories: 1,
        tag: "import-20270115-1430",
        newTags: 0,
        issuesWithImage: 6,
        images: 6,
        removedImages: 0,
      },
    }),
  );
  const next = page.getByRole("button", { name: "Volgende" });

  await login(page, "admin");
  await page.goto("/admin/import");
  // Eerder kiest de pagina het bestand niet: het script is dan nog niet geladen.
  await page.waitForLoadState("networkidle");
  await page.locator("input[type=file]").setInputFiles({
    name: "Fietskaart.kml",
    mimeType: "application/vnd.google-earth.kml+xml",
    buffer: Buffer.from(kml),
  });
  await expect(page.getByText("6 objecten")).toBeVisible();
  await captureImport(page, "importeren-bestand");

  await next.click();
  await select(page, "Gegevensveld voor tags", "soort");
  await page.getByRole("checkbox", { name: /^icoon/ }).uncheck();
  await page.mouse.move(640, 5);
  const field = (label: string) =>
    page.locator(".v-input", { has: page.getByLabel(label) });
  await capture(page, "importeren-instellingen", [
    field("Gegevensveld voor titel"),
    field("Gegevensveld met HTML-opmaak"),
  ]);
  await capture(page, "importeren-velden", [
    page.getByRole("heading", { name: "Velden in de beschrijving" }),
    field("icoon"),
  ]);

  await next.click();
  await select(page, "Categorie voor Knelpunten", "Gevaarlijk");
  await select(page, "Categorie voor Wensen", "Wens");
  await select(page, "Categorie voor Schoolroutes", "Nieuwe categorie…");
  for (const [kind, tag] of [
    ["Oversteek", "oversteek"],
    ["Stalling", "fietsenstalling"],
  ] as const) {
    await page.getByLabel(`Tags voor ${kind}`).click({ force: true });
    await page.getByRole("option", { name: tag }).click();
    // Na een keuze blijft deze lijst open.
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
  }
  await page.mouse.move(640, 5);
  await capture(page, "importeren-categorieen", [
    page.getByText("Koppel elke waarde"),
    page.getByRole("table").first(),
  ]);
  await capture(page, "importeren-tags", [
    page.getByRole("heading", { name: "Tags" }),
    page.getByRole("table").last(),
  ]);

  await next.click();
  await expect(page.getByText("6 van 6 verwerkt")).toBeVisible();
  await captureImport(page, "importeren-controleren");

  await page.getByRole("button", { name: "Importeren", exact: true }).click();
  const showOnMap = page.getByRole("button", { name: "Bekijk op de kaart" });
  await expect(showOnMap).toBeVisible();
  await page.mouse.move(640, 5);
  await capture(page, "importeren-verslag", [
    page.getByRole("heading", { name: "Importeren", exact: true }),
    page.getByRole("alert"),
    showOnMap,
  ]);
});

const importTag = "import-20270115-1430";
const crossings = [
  "Kruising zonder verkeerslicht",
  "Drukke oversteek",
  "Zebrapad ontbreekt",
];

/** Zet een import klaar en ruimt die weer op: anders staat hij ook op de andere screenshots. */
async function withImport(page: Page, actions: () => Promise<void>) {
  const created: string[] = [];
  const create = async (path: string, data: object) => {
    const response = await page.request.post(path, { data });
    await expect(response).toBeOK();
    const { id } = await response.json();
    // Onderwerpen eerst weg, dan pas de tag en de categorie.
    created.unshift(`${path}/${id}`);
    return id;
  };
  try {
    const categoryId = await create("/api/categories", {
      name: "Geïmporteerd",
      color: "#6C757D",
    });
    await create("/api/tags", {
      tag: importTag,
      label: "Import Fietskaart.kml (15-01-2027 14:30)",
    });
    for (const [index, title] of [
      "Overdekte stalling",
      "Te weinig fietsenrekken",
      ...crossings,
    ].entries()) {
      await create("/api/issues", {
        title,
        description: "<p>Een verzonnen voorbeeld.</p>",
        category_id: categoryId,
        tags: [importTag],
        geometry: {
          type: "Point",
          coordinates: [6.15 + index / 100, 52.25],
        },
      });
    }
    await actions();
  } finally {
    for (const path of created) await page.request.delete(path);
  }
}

test("selectie-wijzigen", async ({ page }) => {
  await login(page, "admin");
  // Smal: anders is de tekst op de site te klein.
  await page.setViewportSize({ width: 900, height: 900 });
  await withImport(page, async () => {
    const row = (title: string) => page.getByRole("row", { name: title });
    const table = page.getByRole("table");
    await page.goto(`/lijst?tag=${importTag}`);
    await page.getByRole("button", { name: "Selecteren", exact: true }).click();
    for (const title of crossings) {
      await row(title).getByRole("checkbox").click();
    }
    const selected = page.getByText("3 geselecteerd");
    const edit = page.getByRole("button", { name: "Wijzigen", exact: true });
    await page.mouse.move(450, 5);
    await capture(page, "selectie-import", [selected, edit, table]);

    await edit.click();
    const dialog = page.getByRole("dialog");
    const choose = async (label: string, option: string) => {
      await dialog
        .locator(".v-input", { has: page.getByLabel(label, { exact: true }) })
        .click();
      await page.getByRole("option", { name: option }).click();
      // Alleen bij tags blijft de lijst open. Escape bij een dichte lijst sluit het venster.
      if (label !== "Categorie") await page.keyboard.press("Escape");
      await expect(page.getByRole("listbox")).toBeHidden();
    };
    await choose("Categorie", "Gevaarlijk");
    await choose("Tags toevoegen", "oversteek");
    await choose("Tags verwijderen", "Import Fietskaart.kml");
    await page.mouse.move(450, 5);
    const card = dialog.locator(".v-card");
    await capture(page, "selectie-wijzigen", [card], 0);

    await dialog.getByRole("button", { name: "Volgende" }).click();
    await expect(dialog.getByText("Controleer de wijziging")).toBeVisible();
    await page.mouse.move(450, 5);
    await capture(page, "selectie-wijzigen-controleren", [card], 0);

    await dialog
      .getByRole("button", { name: "3 onderwerpen wijzigen" })
      .click();
    await expect(page.getByText("3 onderwerpen gewijzigd")).toBeVisible();
    // Zonder filter staan de gewijzigde onderwerpen naast de rest van de import.
    await page.goto("/lijst");
    await page.mouse.move(450, 5);
    await capture(page, "selectie-gewijzigd", [
      table.locator("thead"),
      row("Overdekte stalling"),
      row("Te weinig fietsenrekken"),
      ...crossings.map(row),
    ]);
  });
});
