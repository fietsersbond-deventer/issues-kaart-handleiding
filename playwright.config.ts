import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./screenshots",
  testMatch: "*.shots.ts",
  workers: 1,
  timeout: 60_000,
  use: {
    ...devices["Desktop Chrome"],
    // localhost, niet 127.0.0.1: alleen dan toont de kaart het gebied van Deventer.
    baseURL: "http://localhost:3200",
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    locale: "nl-NL",
    channel: process.env.BROWSER_CHANNEL,
  },
  webServer: {
    command: "node screenshots/server.ts",
    url: "http://localhost:3200/kaart",
    reuseExistingServer: false,
    timeout: 600_000,
    stdout: "pipe",
    gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
  },
});
