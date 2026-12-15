import { defineConfig, devices } from "@playwright/test";

import { warsawInstant } from "./lib/dates/warsaw";

const port = Number(process.env.PLAYWRIGHT_PORT ?? 3000);
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${port}`;
/** Matches tests/unit/classify-months.test.ts and tests/support/fixtures.ts E2E month constants. */
const classifierNowIso = warsawInstant(2026, 6, 15, 12, 0, 0).toISOString();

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
      use: {
        ...devices["iPhone 13"],
        // CI installs Chromium only; mobile coverage uses Chromium viewport emulation.
        browserName: "chromium",
      },
    },
    {
      name: "admin-desktop",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run start -- -p ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      ...process.env,
      LPA_CLASSIFIER_NOW_ISO: process.env.LPA_CLASSIFIER_NOW_ISO ?? classifierNowIso,
    },
  },
});