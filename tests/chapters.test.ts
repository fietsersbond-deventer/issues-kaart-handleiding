import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { chapters } from "../docs/.vitepress/chapters.ts";

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "hoofdstukken-"));
});
afterEach(() => rmSync(dir, { recursive: true }));

test("volgt order, met hoofdstukken zonder order achteraan", () => {
  writeFileSync(join(dir, "index.md"), "# Welkom\n");
  writeFileSync(join(dir, "nieuw.md"), "# Nieuw\n");
  writeFileSync(join(dir, "beheer.md"), "---\norder: 10\n---\n\n# Beheer\n");
  writeFileSync(join(dir, "inloggen.md"), "---\norder: 2\n---\n\n# Inloggen\n");

  assert.deepEqual(chapters(dir), [
    { text: "Inloggen", link: "/inloggen" },
    { text: "Beheer", link: "/beheer" },
    { text: "Nieuw", link: "/nieuw" },
  ]);
});

test("zet hoofdstukken per groep, met hoofdstukken zonder groep onderaan", () => {
  const write = (file: string, text: string) =>
    writeFileSync(join(dir, file), text);
  write("hulp.md", "---\norder: 1\n---\n\n# Hulp\n");
  write("beheer.md", "---\ngroup: Beheer\norder: 1\n---\n\n# Beheer\n");
  write(
    "lijst.md",
    "---\ngroup: De kaart gebruiken\norder: 2\n---\n\n# Lijst\n",
  );
  write(
    "kaart.md",
    "---\ngroup: De kaart gebruiken\norder: 1\n---\n\n# Kaart\n",
  );

  assert.deepEqual(chapters(dir), [
    {
      text: "De kaart gebruiken",
      items: [
        { text: "Kaart", link: "/kaart" },
        { text: "Lijst", link: "/lijst" },
      ],
    },
    { text: "Beheer", items: [{ text: "Beheer", link: "/beheer" }] },
    { text: "Hulp", link: "/hulp" },
  ]);
});

test("meldt welk hoofdstuk een onbekende groep heeft", () => {
  writeFileSync(join(dir, "tags.md"), "---\ngroup: Overig\n---\n\n# Tags\n");

  assert.throws(
    () => chapters(dir),
    /tags\.md heeft een onbekende groep: Overig/,
  );
});

test("meldt welk hoofdstuk geen titel heeft", () => {
  writeFileSync(join(dir, "leeg.md"), "Alleen tekst.\n");

  assert.throws(() => chapters(dir), /leeg\.md heeft geen titel/);
});
