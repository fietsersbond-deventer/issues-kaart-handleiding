// De iconen van de knoppen in de kaart. Zonder dit component maakt de editor van
// elk icoon een groot blok met velden, midden in de zin.
const names = Object.keys(import.meta.glob("../docs/public/iconen/*.svg")).map(
  (path) => path.split("/").at(-1).replace(".svg", ""),
);

function createImage(name, alt) {
  const image = document.createElement("img");
  image.src = `/iconen/${name}.svg`;
  image.alt = alt;
  image.style.cssText =
    "width: 1.25em; height: 1.25em; vertical-align: -0.25em";
  return image;
}

/** Laat een icoon kiezen; geeft null terug als de redacteur annuleert. */
function chooseIcon() {
  const dialog = document.createElement("dialog");
  const form = document.createElement("form");
  form.method = "dialog";
  form.style.cssText =
    "display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem";
  for (const name of names) {
    const button = document.createElement("button");
    const label = name.replaceAll("-", " ");
    button.value = name;
    button.style.cssText = "padding: 0.5rem; text-align: left; cursor: pointer";
    button.append(createImage(name, ""), ` ${label}`);
    form.append(button);
  }
  const cancel = document.createElement("button");
  cancel.textContent = "Annuleren";
  cancel.style.cssText = "grid-column: 1 / -1; padding: 0.5rem";
  form.append(cancel);
  dialog.append(form);
  document.body.append(dialog);
  dialog.showModal();

  return new Promise((resolve) => {
    dialog.addEventListener("close", () => {
      const name = dialog.returnValue;
      dialog.remove();
      resolve(name ? { name, alt: name.replaceAll("-", " ") } : null);
    });
  });
}

export const icon = {
  id: "icoon",
  label: "Icoon van een knop",
  icon: "add_reaction",
  type: "inline",
  pattern: /!\[(?<alt>[^\]]*)\]\(\/iconen\/(?<name>[\w-]+)\.svg\)/,
  trigger: "![",
  toInline: ({ name = names[0], alt = name }) =>
    `![${alt}](/iconen/${name}.svg)`,
  toPreview: ({ name = names[0], alt = name }) => createImage(name, alt),
  onInsert: chooseIcon,
  onEdit: chooseIcon,
};
