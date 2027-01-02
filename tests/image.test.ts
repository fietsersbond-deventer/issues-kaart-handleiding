import assert from "node:assert/strict";
import { test } from "node:test";
import { createMarkdownRenderer } from "vitepress";
import { image } from "../docs/.vitepress/image.ts";

const md = await createMarkdownRenderer("docs", { config: image });

test("zet de afmetingen bij een afbeelding, hooguit 600 pixels hoog", () => {
  const html = md.render("![Kaart](/afbeeldingen/kaart-gefilterd.webp)");
  const [, width, height] = html.match(/width="(\d+)" height="(\d+)"/)!;

  assert.equal(Number(height), 600);
  assert.ok(Number(width) > 0);
});

test("laat iconen en onbekende afbeeldingen ongemoeid", () => {
  const html = md.render(
    "![zoeken](/iconen/zoeken.svg) ![Weg](/afbeeldingen/bestaat-niet.webp)",
  );

  assert.doesNotMatch(html, /width=/);
});
