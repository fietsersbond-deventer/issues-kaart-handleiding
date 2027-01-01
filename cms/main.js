import CMS from "@sveltia/cms";
import { icon } from "./icon.js";
import previewStyle from "./preview.css?inline";
import { warning } from "./warning.js";

CMS.registerEditorComponent(icon);
CMS.registerEditorComponent(warning);
// Op de site staat de tekst in .vp-doc, in het voorbeeld direct in de body.
CMS.registerPreviewStyle(
  previewStyle.replaceAll(".vp-doc", ":is(.vp-doc, body)"),
  { raw: true },
);
CMS.init();
