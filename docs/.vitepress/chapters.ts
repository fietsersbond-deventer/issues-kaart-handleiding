import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const docsDir = join(import.meta.dirname, "..");

/** De groepen in het menu, op volgorde. Het redactiescherm heeft dezelfde lijst, in docs/public/admin/config.yml. */
const groups = ["De kaart gebruiken", "Meewerken aan de kaart", "Beheer"];

/**
 * Alle hoofdstukken voor het menu, per `group` en daarbinnen op volgorde van
 * `order`. Zonder groep komt een hoofdstuk onderaan, zonder `order` achteraan.
 */
export function chapters(dir = docsDir) {
  const all = readdirSync(dir)
    .filter((file) => file.endsWith(".md") && file !== "index.md")
    .map((file) => {
      const source = readFileSync(join(dir, file), "utf8");
      const title = source.match(/^# (.+)$/m)?.[1];
      if (!title) throw new Error(`docs/${file} heeft geen titel (Kop 1).`);
      const group = source.match(/^group: (.+)$/m)?.[1];
      if (group && !groups.includes(group))
        throw new Error(`docs/${file} heeft een onbekende groep: ${group}.`);
      const order = Number(source.match(/^order: (\d+)$/m)?.[1] ?? Infinity);
      return {
        text: title.trim(),
        link: `/${file.slice(0, -3)}`,
        group,
        order,
      };
    })
    .sort((a, b) =>
      a.order === b.order ? a.text.localeCompare(b.text) : a.order - b.order,
    );
  const inGroup = (name?: string) =>
    all
      .filter(({ group }) => group === name)
      .map(({ text, link }) => ({ text, link }));

  return [
    ...groups
      .map((text) => ({ text, items: inGroup(text) }))
      .filter(({ items }) => items.length > 0),
    ...inGroup(),
  ];
}
