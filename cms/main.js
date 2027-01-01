import CMS from "@sveltia/cms";
import { icon } from "./icon.js";
import { warning } from "./warning.js";

CMS.registerEditorComponent(icon);
CMS.registerEditorComponent(warning);
CMS.init();
