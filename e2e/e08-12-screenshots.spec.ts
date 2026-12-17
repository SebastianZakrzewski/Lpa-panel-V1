import { mkdirSync } from "node:fs";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { openSubmitDialogOnMonth } from "./helpers/e08-12-open-submit-dialog";
import {
  E08_12_SCREENSHOT_ROOT,
  ensureE0812Admin,
  ensureE0812ScreenshotContext,
  loginE0812Admin,
  loginE0812Trainer,
  type E0812ScreenshotContext,
} from "./helpers/e08-12-screenshot-setup";

const WIDTHS = [1280, 390] as const;

type ScreenCapture = {
  slug: string;
  render: (page: Page, ctx: E0812ScreenshotContext) => Promise<void>;
  assert: (page: Page) => Promise<void>;
};

const SCREENS: ScreenCapture[] = [
  {
    slug: "pulpit",
    render: async (page) => {
      await loginE0812Trainer(page);
      await page.goto("/pulpit?year=2026");
    },
    assert: async (page) => {
      const pulpitPromo = page.locator('section[aria-labelledby="pulpit-promo-heading"]');
      await expect(pulpitPromo.getByRole("heading", { level: 1 })).toHaveText("Pulpit");
      await expect(page.getByText(/Dzień dobry/)).toBeVisible();
    },
  },
  {
    slug: "raporty-widok-miesieczny",
    render: async (page) => {
      await loginE0812Trainer(page);
      await page.goto("/reports?year=2026");
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Raporty", level: 1 })).toBeVisible();
    },
  },
  {
    slug: "moje-warsztaty-lista",
    render: async (page) => {
      await loginE0812Trainer(page);
      await page.goto("/months?year=2026");
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Moje warsztaty", level: 1 })).toBeVisible();
    },
  },
  {
    slug: "placowki-listy-trainer",
    render: async (page) => {
      await loginE0812Trainer(page);
      await page.goto("/facilities");
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Placówki", level: 1 })).toBeVisible();
    },
  },
  {
    slug: "placowki-listy-admin",
    render: async (page) => {
      await loginE0812Admin(page);
      await page.goto("/admin/facilities");
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Placówki", level: 1 })).toBeVisible();
    },
  },
  {
    slug: "placowka-v2",
    render: async (page, ctx) => {
      await loginE0812Trainer(page);
      await page.goto(`/facilities/${ctx.facilityId}?year=2026`);
    },
    assert: async (page) => {
      await expect(
        page.getByRole("heading", { name: "Warsztaty w tej placówce", level: 2 }),
      ).toBeVisible();
    },
  },
  {
    slug: "raport-szkic-v2",
    render: async (page, ctx) => {
      await loginE0812Trainer(page);
      await page.goto(`/months?month=${ctx.draftMonth}&newWorkshop=1`);
      await page.getByTestId("workshop-v2-form").waitFor({ timeout: 30_000 });
    },
    assert: async (page) => {
      await expect(page.getByTestId("workshop-v2-form")).toBeVisible();
    },
  },
  {
    slug: "raport-szkic-v2-nowa-z-placowki",
    render: async (page, ctx) => {
      await loginE0812Trainer(page);
      await page.goto(`/facilities/${ctx.facilityId}`);
      await page.getByRole("button", { name: /Dodaj warsztat/i }).click();
      const dialog = page.getByRole("dialog");
      if (await dialog.isVisible().catch(() => false)) {
        await page.getByRole("link", { name: "Dalej" }).click();
      }
      await page.getByTestId("workshop-v2-form").waitFor({ timeout: 30_000 });
    },
    assert: async (page) => {
      await expect(page.getByTestId("workshop-v2-form")).toBeVisible();
    },
  },
  {
    slug: "raport-przeslij-dialog",
    render: async (page, ctx) => {
      await loginE0812Trainer(page);
      await openSubmitDialogOnMonth(page, ctx.draftMonth);
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { name: "Prześlij raport" })).toBeVisible();
    },
  },
  {
    slug: "nowy-warsztat-z-naglowka",
    render: async (page) => {
      await loginE0812Trainer(page);
      await page.goto("/months?year=2026");
      const addWorkshop = page
        .getByRole("button", { name: /Dodaj warsztat/i })
        .or(page.getByRole("link", { name: /Dodaj warsztat/i }));
      await addWorkshop.click();
      const dialog = page.getByRole("dialog");
      if (await dialog.isVisible().catch(() => false)) {
        await page.getByRole("link", { name: "Dalej" }).click();
      }
      await page.getByTestId("workshop-v2-form").waitFor({ timeout: 60_000 });
    },
    assert: async (page) => {
      await expect(page.getByTestId("workshop-v2-form")).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    },
  },
];

let screenshotContext: E0812ScreenshotContext;

test.describe("E08-12 verification screenshots", () => {
  test.describe.configure({ mode: "serial" });
  test.setTimeout(180_000);

  test.beforeAll(async () => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-12-REQ-01: requires service role for local Supabase");
    await ensureE0812Admin();
    screenshotContext = await ensureE0812ScreenshotContext();
  });

  for (const screen of SCREENS) {
    test(`capture ${screen.slug}`, async ({ browser }) => {
      test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-12-REQ-01: requires service role for local Supabase");
      if (screen.slug === "raport-przeslij-dialog") {
        test.setTimeout(240_000);
      }

      for (const width of WIDTHS) {
        const outDir = path.join(process.cwd(), E08_12_SCREENSHOT_ROOT, screen.slug);
        mkdirSync(outDir, { recursive: true });

        const context = await browser.newContext({
          viewport: { width, height: 900 },
        });
        const page = await context.newPage();
        try {
          await screen.render(page, screenshotContext);
          await screen.assert(page);
          await page.screenshot({
            path: path.join(outDir, `${width}.png`),
            fullPage: true,
          });
        } finally {
          await context.close();
        }
      }
    });
  }
});