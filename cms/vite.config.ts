import { defineConfig } from "vite";

// Bundelt het redactiescherm tot losse bestanden die met de site meegaan.
// Wie inlogt geeft het scherm toegang tot de repo, dus het komt niet van een CDN.
export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  publicDir: false,
  build: {
    outDir: "../docs/public/admin/cms",
    emptyOutDir: true,
    // Lettertypen in de stylesheet zelf: het voorbeeld kan geen losse bestanden laden.
    assetsInlineLimit: 50_000,
    chunkSizeWarningLimit: 4000,
    rolldownOptions: {
      input: "main.js",
      output: { entryFileNames: "sveltia-cms.js" },
    },
  },
});
