import { h } from "vue";
import DefaultTheme from "vitepress/theme-without-fonts";
import ChapterList from "./ChapterList.vue";
import "./style.css";

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      "doc-footer-before": () => h(ChapterList),
    }),
};
