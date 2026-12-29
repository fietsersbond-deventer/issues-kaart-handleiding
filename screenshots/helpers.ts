import { expect, type Page } from "@playwright/test";
import { password, users } from "./seed.ts";

/** Slaat het scherm op zodra alle kaarttegels binnen zijn. */
export async function capture(page: Page, name: string) {
  // "networkidle" geldt alleen voor het laden van de pagina, niet voor tegels
  // die de kaart na een klik of zoomstap ophaalt.
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(3000);
  await page.screenshot({
    path: `docs/public/afbeeldingen/${name}.png`,
    animations: "disabled",
  });
}

/** De kaart begint bij het hele gebied. Zoomt in op de stad, waar de onderwerpen staan. */
export async function zoomToCity(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.mouse.move(440, 476);
  for (let step = 0; step < 3; step++) {
    await page.mouse.wheel(0, -200);
    await page.waitForTimeout(500);
  }
}

export async function login(page: Page, user: keyof typeof users) {
  await page.goto("/login");
  await page
    .getByLabel("E-mailadres of gebruikersnaam")
    .fill(users[user].username);
  await page.getByLabel("Wachtwoord", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Login", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Nieuw onderwerp toevoegen" }),
  ).toBeVisible();
}
