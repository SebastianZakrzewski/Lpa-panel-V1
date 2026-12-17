import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PLAYWRIGHT_PORT ?? 3000);
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "trainer-mobile",
      testIgnore:
        /e07-screenshots\.spec\.ts$|e08-12-screenshots\.spec\.ts$|story-18-design-assets-screenshots\.spec\.ts$/,
      use: {
        ...devices["iPhone 13"],
        // CI installs Chromium only; mobile coverage uses Chromium viewport emulation.
        browserName: "chromium",
      },
    },
    {
      name: "admin-desktop",
      testIgnore:
        /e07-screenshots\.spec\.ts$|e08-12-screenshots\.spec\.ts$|story-18-design-assets-screenshots\.spec\.ts$/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "screenshots",
      testMatch: /e07-screenshots\.spec\.ts$/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "e08-12-screenshots",
      testMatch: /e08-12-screenshots\.spec\.ts$/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "story-18-screenshots",
      testMatch: /story-18-design-assets-screenshots\.spec\.ts$/,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run start -- -p ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});