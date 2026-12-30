import assert from "node:assert/strict";
import { test } from "node:test";
import { createMarkdownRenderer } from "vitepress";
import { video } from "../docs/.vitepress/video.ts";

const md = await createMarkdownRenderer("docs", { config: video });

test("maakt van een filmpje een videospeler met de uitleg als label", () => {
  const html = md.render('![Een "vlak" aanpassen](/filmpjes/vlak.webm)');

  assert.match(html, /<video src="\/filmpjes\/vlak\.webm"/);
  assert.match(html, /aria-label="Een &quot;vlak&quot; aanpassen" controls/);
  assert.doesNotMatch(html, /<img/);
});

test("laat afbeeldingen ongemoeid", () => {
  const html = md.render("![Kaart](/afbeeldingen/kaart.png)");

  assert.match(html, /<img src="\/afbeeldingen\/kaart\.png" alt="Kaart"/);
  assert.doesNotMatch(html, /<video/);
});
