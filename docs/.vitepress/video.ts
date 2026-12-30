import type { MarkdownRenderer } from "vitepress";

/** Maakt van `![uitleg](/filmpjes/naam.webm)` een videospeler. */
export function video(md: MarkdownRenderer) {
  const image = md.renderer.rules.image!;
  md.renderer.rules.image = (tokens, index, options, env, self) => {
    const token = tokens[index]!;
    const src = token.attrGet("src") ?? "";
    if (!src.endsWith(".webm")) return image(tokens, index, options, env, self);
    const label = md.utils.escapeHtml(token.content);
    return `<video src="${md.utils.escapeHtml(src)}" aria-label="${label}" controls muted playsinline preload="metadata"></video>`;
  };
}
