import { defineConfig } from "vitepress";
import { chapters } from "./chapters";
import { image } from "./image";
import { video } from "./video";

export default defineConfig({
  lang: "nl-NL",
  title: "Handleiding knelpuntenkaart",
  description:
    "Voor bezoekers van de kaart en vrijwilligers van Fietsersbond-afdelingen",
  head: [["link", { rel: "icon", href: "/favicon.ico" }]],
  appearance: false,
  markdown: {
    config: (md) => {
      image(md);
      video(md);
    },
  },
  themeConfig: {
    logo: { src: "/fietsersbond-beeldmerk.webp", alt: "Fietsersbond" },
    siteTitle: "Fietsersbond Handleiding",
    nav: [
      { text: "Oefenen", link: "https://test.kaart.fietsersbond.nl/kaart" },
    ],
    sidebar: [{ text: "Welkom", link: "/" }, ...chapters()],
    outline: { label: "Op deze pagina" },
    docFooter: { prev: "Vorige", next: "Volgende" },
    sidebarMenuLabel: "Menu",
    returnToTopLabel: "Naar boven",
    skipToContentLabel: "Naar de inhoud",
    notFound: {
      title: "Pagina niet gevonden",
      quote: "Deze pagina bestaat niet (meer).",
      linkText: "Naar het begin",
      linkLabel: "Naar het begin van de handleiding",
    },
    search: {
      provider: "local",
      options: {
        translations: {
          button: { buttonText: "Zoeken", buttonAriaLabel: "Zoeken" },
          modal: {
            displayDetails: "Details tonen",
            resetButtonTitle: "Wissen",
            backButtonTitle: "Sluiten",
            noResultsText: "Niets gevonden voor",
            footer: {
              selectText: "openen",
              navigateText: "kiezen",
              closeText: "sluiten",
            },
          },
        },
      },
    },
  },
});
