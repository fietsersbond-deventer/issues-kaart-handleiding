import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { imageSize } from "image-size";
import type { MarkdownRenderer } from "vitepress";

const publicDir = join(import.meta.dirname, "../public");
/** Gelijk aan max-height in theme/style.css. */
const MAX_HEIGHT = 600;

/**
 * Zet de afmetingen bij een afbeelding. De browser houdt dan ruimte vrij, zodat
 * een link naar een kopje goed uitkomt terwijl de afbeeldingen nog laden.
 */
export function image(md: MarkdownRenderer) {
  const render = md.renderer.rules.image!;
  md.renderer.rules.image = (tokens, index, options, env, self) => {
    const token = tokens[index]!;
    const src = decodeURI(token.attrGet("src") ?? "");
    const file = join(publicDir, src);
    if (src.startsWith("/afbeeldingen/") && existsSync(file)) {
      const { width, height } = imageSize(readFileSync(file));
      // Met de volle breedte zou max-height een hoog beeld platdrukken.
      const scale = Math.min(1, MAX_HEIGHT / height);
      token.attrSet("width", String(Math.round(width * scale)));
      token.attrSet("height", String(Math.round(height * scale)));
    }
    return render(tokens, index, options, env, self);
  };
}
