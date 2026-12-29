import { expect, test, type Page } from "@playwright/test";

/** Slaat het scherm op zodra alle kaarttegels binnen zijn. */
async function capture(page: Page, name: string) {
  await page.waitForLoadState("networkidle");
  await page.screenshot({
    path: `docs/public/afbeeldingen/${name}.png`,
    animations: "disabled",
  });
}

test("kaart-overzicht", async ({ page }) => {
  await page.goto("/kaart");
  await expect(page.getByRole("checkbox", { name: /Wens/ })).toBeVisible();
  // De kaart begint bij het hele gebied. Zoom in op de stad, waar de onderwerpen staan.
  await page.waitForLoadState("networkidle");
  await page.mouse.move(440, 476);
  for (let step = 0; step < 3; step++) {
    await page.mouse.wheel(0, -200);
    await page.waitForTimeout(500);
  }
  // Eerst naar een lege plek op de kaart, anders blijft de tooltip staan.
  await page.mouse.move(400, 750);
  await page.mouse.move(640, 5);
  await capture(page, "kaart-overzicht");
});

test("kaart-gefilterd", async ({ page }) => {
  await page.goto("/kaart");
  await page.getByRole("checkbox", { name: /Gevaarlijk/ }).click();
  await expect(
    page.getByRole("button", { name: /3 plekken op de kaart/ }),
  ).toBeVisible();
  // De muis weg van de legenda, anders blijft de rij gemarkeerd.
  await page.mouse.move(640, 5);
  await capture(page, "kaart-gefilterd");
});
