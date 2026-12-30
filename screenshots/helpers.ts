import { expect, type Locator, type Page } from "@playwright/test";
import { password, users } from "./seed.ts";

/**
 * Slaat het scherm op zodra alle kaarttegels binnen zijn. Met `around` alleen
 * het deel rond die elementen, zodat kleine tekst leesbaar blijft.
 */
export async function capture(
  page: Page,
  name: string,
  around?: Locator[],
  margin = 8,
) {
  // "networkidle" geldt alleen voor het laden van de pagina, niet voor tegels
  // die de kaart na een klik of zoomstap ophaalt.
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(3000);
  await page.screenshot({
    path: `docs/public/afbeeldingen/${name}.png`,
    animations: "disabled",
    clip: around && (await areaAround(around, margin)),
  });
}

/** De rechthoek om alle elementen heen, met een marge. */
async function areaAround(elements: Locator[], margin: number) {
  const boxes = await Promise.all(
    elements.map(async (element) => (await element.boundingBox())!),
  );
  const x = Math.max(0, Math.min(...boxes.map((box) => box.x)) - margin);
  const y = Math.min(...boxes.map((box) => box.y)) - margin;
  const right = Math.max(...boxes.map((box) => box.x + box.width)) + margin;
  const bottom = Math.max(...boxes.map((box) => box.y + box.height)) + margin;
  return { x, y, width: right - x, height: bottom - y };
}

/** Neemt een filmpje op van `actions`. */
export async function record(
  page: Page,
  name: string,
  actions: () => Promise<void>,
) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(3000);
  await showCursor(page);
  await page.screencast.start({
    path: `docs/public/filmpjes/${name}.webm`,
    size: { width: 1280, height: 800 },
  });
  await page.waitForTimeout(1000);
  await actions();
  await page.waitForTimeout(2000);
  await page.screencast.stop();
}

/** Een opname bevat geen muisaanwijzer. Tekent een pijl, met een ring bij indrukken. */
async function showCursor(page: Page) {
  await page.evaluate(() => {
    const cursor = document.createElement("div");
    cursor.style.cssText =
      "position: fixed; left: 640px; top: 400px; z-index: 99999; pointer-events: none";
    // De punt van de pijl en het midden van de ring liggen op (20, 20).
    cursor.innerHTML = `<svg width="60" height="60" style="position: absolute; left: -20px; top: -20px">
      <circle cx="20" cy="20" r="17" fill="none" stroke="#e31e1e" stroke-width="4" visibility="hidden"/>
      <path d="M20 20v27l6-6 5 11 5-2-5-11h9z" fill="#111" stroke="#fff" stroke-width="2"/>
    </svg>`;
    document.body.append(cursor);
    const ring = cursor.querySelector("circle")!;
    const capture = { capture: true };
    window.addEventListener(
      "pointermove",
      ({ clientX, clientY }) => {
        cursor.style.left = `${clientX}px`;
        cursor.style.top = `${clientY}px`;
      },
      capture,
    );
    window.addEventListener(
      "pointerdown",
      () => ring.setAttribute("visibility", "visible"),
      capture,
    );
    window.addEventListener(
      "pointerup",
      () => ring.setAttribute("visibility", "hidden"),
      capture,
    );
  });
}

type Point = [x: number, y: number];

/** Beweegt de muis in een tempo dat in een filmpje te volgen is. */
async function glide(page: Page, [fromX, fromY]: Point, [toX, toY]: Point) {
  const steps = 20;
  for (let step = 1; step <= steps; step++) {
    const part = step / steps;
    await page.mouse.move(
      fromX + (toX - fromX) * part,
      fromY + (toY - fromY) * part,
    );
    await page.waitForTimeout(25);
  }
  await page.waitForTimeout(400);
}

/** Gaat van `start` naar `from` en sleept vandaar naar `to`. */
export async function drag(page: Page, start: Point, from: Point, to: Point) {
  await glide(page, start, from);
  await page.mouse.down();
  await glide(page, from, to);
  await page.mouse.up();
  await page.waitForTimeout(600);
}

/** Gaat van `start` naar het midden van `target` en klikt. */
export async function glideAndClick(page: Page, start: Point, target: Locator) {
  const { x, y, width, height } = (await target.boundingBox())!;
  await glide(page, start, [x + width / 2, y + height / 2]);
  await page.mouse.down();
  await page.waitForTimeout(200);
  await page.mouse.up();
}

/** Gaat van `start` naar `target` en draait daar aan het scrollwiel. */
export async function glideAndZoom(
  page: Page,
  start: Point,
  target: Point,
  direction: "in" | "out",
) {
  await glide(page, start, target);
  await page.mouse.wheel(0, direction === "in" ? -400 : 400);
  await page.waitForTimeout(1500);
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
