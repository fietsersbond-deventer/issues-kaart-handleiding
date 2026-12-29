import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const docsDir = join(import.meta.dirname, "..");

/** Alle hoofdstukken voor het menu, op volgorde van `order`. Zonder `order` komt een hoofdstuk achteraan. */
export function chapters(dir = docsDir) {
  return readdirSync(dir)
    .filter((file) => file.endsWith(".md") && file !== "index.md")
    .map((file) => {
      const source = readFileSync(join(dir, file), "utf8");
      const title = source.match(/^# (.+)$/m)?.[1];
      if (!title) throw new Error(`docs/${file} heeft geen titel (Kop 1).`);
      const order = Number(source.match(/^order: (\d+)$/m)?.[1] ?? Infinity);
      return { text: title.trim(), link: `/${file.slice(0, -3)}`, order };
    })
    .sort((a, b) =>
      a.order === b.order ? a.text.localeCompare(b.text) : a.order - b.order,
    )
    .map(({ text, link }) => ({ text, link }));
}
