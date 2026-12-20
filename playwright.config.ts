import { defineConfig } from "@playwright/test";

/**
 * Visual and behaviour checks of the real app. Start the app first (npm run build && npm start, or npm run dev),
 * or set BASE_URL. Chrome is used where installed (CHROME_PATH), otherwise Playwright's own Chromium.
 */
export default defineConfig({
  testDir: "tests/visual",
  outputDir: "test-results",
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] } : { args: ["--no-sandbox"] },
    reducedMotion: "reduce",
  },
});
