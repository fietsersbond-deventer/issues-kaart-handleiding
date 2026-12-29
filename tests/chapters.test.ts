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

test("meldt welk hoofdstuk geen titel heeft", () => {
  writeFileSync(join(dir, "leeg.md"), "Alleen tekst.\n");

  assert.throws(() => chapters(dir), /leeg\.md heeft geen titel/);
});
