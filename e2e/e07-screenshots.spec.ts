import { mkdirSync } from "node:fs";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { ADMIN_MATRIX_CAPTION } from "../features/admin/domain/admin-messages";
import {
  e07ScreenshotTargets,
  ensureScreenshotAdmin,
  ensureScreenshotTrainerWithReports,
  loginWithPassword,
} from "./helpers/e07-screenshot-setup";

const OUTPUT_ROOT = path.join(process.cwd(), ".screenshot-pairs");
const MOCKUPS_ROOT = path.join(
  process.cwd(),
  "_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups",
);

const WIDTHS = [1280, 390] as const;
const ADMIN_MONTH = "2026-03";

type ScreenCapture = {
  slug: string;
  mockup: string;
  render: (page: Page, context: { draftMonth: string; submittedMonth: string }) => Promise<void>;
  assert: (page: Page) => Promise<void>;
};

const SCREENS: ScreenCapture[] = [
  {
    slug: "logowanie",
    mockup: "logowanie.html",
    render: async (page) => {
      await page.goto("/login");
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Logowanie" })).toBeVisible();
    },
  },
  {
    slug: "miesiace-trenera",
    mockup: "miesiace-trenera.html",
    render: async (page) => {
      await loginWithPassword(page, e07ScreenshotTargets.seededTrainerEmail);
      await page.waitForURL(/\/(months|company)/, { timeout: 60_000 });
      await page.goto("/months");
      await page.waitForURL(/\/months/, { timeout: 30_000 });
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Miesiące" })).toBeVisible();
    },
  },
  {
    slug: "raport-szkic",
    mockup: "raport-szkic.html",
    render: async (page, { draftMonth }) => {
      await loginWithPassword(page, e07ScreenshotTargets.trainerEmail);
      await page.waitForURL(/\/months/, { timeout: 30_000 });
      await page.goto(`/months?month=${draftMonth}`);
      await page.getByRole("button", { name: "Dodaj warsztat" }).click();
    },
    assert: async (page) => {
      await expect(page.getByRole("button", { name: "Zapisz szkic" })).toBeVisible();
    },
  },
  {
    slug: "raport-szkic-mobile",
    mockup: "raport-szkic-mobile.html",
    render: async (page, { draftMonth }) => {
      await loginWithPassword(page, e07ScreenshotTargets.trainerEmail);
      await page.waitForURL(/\/months/, { timeout: 30_000 });
      await page.goto(`/months?month=${draftMonth}`);
      await page.getByRole("button", { name: "Dodaj warsztat" }).click();
    },
    assert: async (page) => {
      await expect(page.getByRole("button", { name: "Zapisz szkic" })).toBeVisible();
    },
  },
  {
    slug: "raport-odczyt",
    mockup: "raport-odczyt.html",
    render: async (page, { submittedMonth }) => {
      await loginWithPassword(page, e07ScreenshotTargets.trainerEmail);
      await page.waitForURL(/\/months/, { timeout: 30_000 });
      await page.goto(`/months?month=${submittedMonth}`);
    },
    assert: async (page) => {
      await expect(
        page.getByText("Raport złożony. Poprawki przyjmuje Fundacja poza panelem."),
      ).toBeVisible();
    },
  },
  {
    slug: "placowka",
    mockup: "placowka.html",
    render: async (page) => {
      await loginWithPassword(page, e07ScreenshotTargets.seededTrainerEmail);
      await page.waitForURL(/\/(months|company)/, { timeout: 60_000 });
      await page.goto(`/facilities/${e07ScreenshotTargets.seededFacilityId}`);
    },
    assert: async (page) => {
      await expect(page.getByLabel("Nazwa")).toBeVisible();
    },
  },
  {
    slug: "placowki-listy",
    mockup: "placowki-listy.html",
    render: async (page) => {
      await loginWithPassword(page, e07ScreenshotTargets.seededTrainerEmail);
      await page.waitForURL(/\/months/, { timeout: 30_000 });
      await page.goto("/facilities");
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Placówki" })).toBeVisible();
    },
  },
  {
    slug: "admin-przeglad",
    mockup: "admin-przeglad.html",
    render: async (page) => {
      await loginWithPassword(page, e07ScreenshotTargets.adminEmail);
      await page.waitForURL(/\/admin/, { timeout: 30_000 });
      await page.goto(`/admin?month=${ADMIN_MONTH}`);
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Przegląd miesiąca" })).toBeVisible();
    },
  },
  {
    slug: "admin-trenerzy",
    mockup: "admin-trenerzy.html",
    render: async (page) => {
      await loginWithPassword(page, e07ScreenshotTargets.adminEmail);
      await page.waitForURL(/\/admin/, { timeout: 30_000 });
      await page.goto(`/admin/trainers?month=${ADMIN_MONTH}`);
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Trenerzy" })).toBeVisible();
    },
  },
  {
    slug: "macierz-administratora",
    mockup: "macierz-administratora.html",
    render: async (page) => {
      await loginWithPassword(page, e07ScreenshotTargets.adminEmail);
      await page.waitForURL(/\/admin/, { timeout: 30_000 });
      await page.goto(`/admin/matrix?month=${ADMIN_MONTH}`);
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Macierz raportów" })).toBeVisible();
      await expect(page.getByRole("grid", { name: ADMIN_MATRIX_CAPTION })).toBeVisible();
    },
  },
];

let reportMonths: { draftMonth: string; submittedMonth: string };

test.describe("E07 screenshot pairs", () => {
  test.describe.configure({ mode: "serial" });
  test.setTimeout(180_000);

  test.beforeAll(async () => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E07-REQ-05: requires service role for local Supabase");
    await ensureScreenshotAdmin();
    reportMonths = await ensureScreenshotTrainerWithReports();
  });

  for (const screen of SCREENS) {
    test(`capture ${screen.slug}`, async ({ browser }) => {
      test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E07-REQ-05: requires service role for local Supabase");

      for (const width of WIDTHS) {
        const outDir = path.join(OUTPUT_ROOT, screen.slug, String(width));
        mkdirSync(outDir, { recursive: true });

        const context = await browser.newContext({
          viewport: { width, height: 900 },
        });
        const page = await context.newPage();
        try {
          await screen.render(page, reportMonths!);
          await screen.assert(page);
          await page.screenshot({
            path: path.join(outDir, "app.png"),
            fullPage: true,
          });
        } finally {
          await context.close();
        }

        const mockupPath = path.join(MOCKUPS_ROOT, screen.mockup);
        const mockupContext = await browser.newContext({
          viewport: { width, height: 900 },
        });
        const mockupPage = await mockupContext.newPage();
        try {
          await mockupPage.goto(`file://${mockupPath}`);
          await mockupPage.screenshot({
            path: path.join(outDir, "mockup.png"),
            fullPage: true,
          });
        } finally {
          await mockupContext.close();
        }
      }
    });
  }
});