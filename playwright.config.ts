import { defineConfig, devices } from "@playwright/test";

// De voorbeeldsite en de twee accounts daarop, zie .env.example.
process.loadEnvFile();

export default defineConfig({
  testDir: "./screenshots",
  testMatch: "*.shots.ts",
  workers: 1,
  timeout: 60_000,
  use: {
    ...devices["Desktop Chrome"],
    baseURL: process.env.VOORBEELD_SITE,
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    locale: "nl-NL",
    channel: process.env.BROWSER_CHANNEL,
  },
});
