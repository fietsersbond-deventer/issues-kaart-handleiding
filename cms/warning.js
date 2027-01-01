/** Een vak met "Let op". VitePress maakt het op uit `> [!WARNING] Let op`. */
export const warning = {
  id: "let-op",
  label: "Let op",
  icon: "warning",
  fields: [
    {
      name: "text",
      label: "Tekst",
      widget: "richtext",
      hint: "De kop ‘Let op’ komt er vanzelf boven.",
      buttons: ["bold", "italic", "code", "link", "bulleted-list"],
      editor_components: [],
    },
  ],
  pattern: /^> \[!WARNING\] Let op\n(?<quote>>.*(?:\n>.*)*)$/m,
  fromBlock: ({ groups }) => ({
    text: groups.quote.replaceAll(/^> ?/gm, ""),
  }),
  toBlock: ({ text = "" }) =>
    `> [!WARNING] Let op\n${text.trim().replaceAll(/^/gm, "> ").replaceAll(/^> $/gm, ">")}`,
  toPreview: ({ text = "" }) =>
    `<div class="warning custom-block"><p class="custom-block-title">Let op</p>\n\n${text}\n\n</div>`,
};
