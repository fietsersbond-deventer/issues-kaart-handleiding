import { defineConfig } from "vitepress";

export default defineConfig({
  lang: "nl-NL",
  title: "Handleiding knelpuntenkaart",
  description: "Voor vrijwilligers van Fietsersbond-afdelingen",
  head: [["link", { rel: "icon", href: "/favicon.ico" }]],
  appearance: false,
  themeConfig: {
    logo: { src: "/fietsersbond-logo.svg", alt: "Fietsersbond" },
    siteTitle: "Handleiding",
    nav: [
      { text: "Oefenen", link: "https://test.kaart.fietsersbond.nl/kaart" },
    ],
    // Eén regel per hoofdstuk, in leesvolgorde.
    sidebar: [
      { text: "Welkom", link: "/" },
      { text: "Inleiding", link: "/inleiding" },
      { text: "Inloggen", link: "/inloggen" },
      { text: "De kaart bekijken", link: "/de-kaart-bekijken" },
      { text: "Een onderwerp toevoegen", link: "/een-onderwerp-toevoegen" },
      { text: "Tekst en beeld", link: "/tekst-en-beeld" },
      { text: "De lijst met onderwerpen", link: "/de-lijst-met-onderwerpen" },
      { text: "Samenwerken", link: "/samenwerken" },
      { text: "Beheer", link: "/beheer" },
      { text: "Hulp en contact", link: "/hulp-en-contact" },
    ],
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
