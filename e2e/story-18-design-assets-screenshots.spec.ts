import { mkdirSync } from "node:fs";
import path from "node:path";

import {
  expect,
  test,
  type BrowserContext,
  type Locator,
  type Page,
} from "@playwright/test";

import { SETTLEMENTS_PAGE_TITLE } from "../features/settlements/domain/settlement-messages";
import {
  e07ScreenshotTargets,
  ensureScreenshotTrainerWithReports,
  loginWithPassword,
} from "./helpers/e07-screenshot-setup";

const OUTPUT_DIR = path.join(process.cwd(), ".screenshot-pairs", "story-18");
const WIDTHS = [1280, 390] as const;

const LOGIN_HERO_WEBP = "/images/login/login-panel-bez-logo.webp";

async function expectWebpImageLoaded(locator: Locator, webpPublicPath: string) {
  await expect(locator).toBeVisible();
  const fileName = webpPublicPath.split("/").pop() ?? webpPublicPath;
  await expect
    .poll(async () => {
      const src = await locator.evaluate((img: HTMLImageElement) => img.currentSrc || img.src);
      return src.includes(webpPublicPath) || src.includes(encodeURIComponent(webpPublicPath)) || src.includes(fileName);
    })
    .toBe(true);
  const naturalWidth = await locator.evaluate((img: HTMLImageElement) => img.naturalWidth);
  expect(naturalWidth).toBeGreaterThan(0);
}

function hubPromoLocator(page: Page, headingId: string) {
  return page.locator(`section[aria-labelledby="${headingId}"]`);
}

function hubArtLocator(promo: Locator, width: number) {
  if (width >= 768) {
    return promo.locator("img.hidden.md\\:block");
  }
  return promo.locator("div.shrink-0.md\\:hidden img");
}

function loginHeroArtLocator(page: Page, width: number) {
  const heroPanel = page
    .locator("div.flex.min-h-screen.w-full")
    .locator("> div")
    .filter({ has: page.getByLabel("Wróć na stronę główną") });
  if (width >= 1024) {
    return heroPanel.locator("img.hidden.lg\\:block");
  }
  return heroPanel.locator("img.lg\\:hidden");
}

async function captureStory18Screen(
  page: Page,
  width: number,
  slug: string,
  render: () => Promise<void>,
  assertScreen: () => Promise<void>,
) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  await render();
  await assertScreen();
  await page.screenshot({
    path: path.join(OUTPUT_DIR, `${slug}-${width}.png`),
    fullPage: true,
  });
}

test.describe("story 18 design asset screenshots", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeAll(async () => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "REQ-18-06: requires service role for local Supabase");
    await ensureScreenshotTrainerWithReports();
  });

  for (const width of WIDTHS) {
    test.describe(`${width}px`, () => {
      test.describe.configure({ mode: "serial" });

      test("login-gate", async ({ browser }) => {
        test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "REQ-18-06: requires service role for local Supabase");

        const context = await browser.newContext({
          viewport: { width, height: 900 },
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        try {
          await captureStory18Screen(
            page,
            width,
            "login-gate",
            async () => {
              await page.goto("/login");
              await page.waitForURL(/\/login/);
            },
            async () => {
              await expect(page.getByRole("heading", { name: "Witaj ponownie" })).toBeVisible();
              await expectWebpImageLoaded(loginHeroArtLocator(page, width), LOGIN_HERO_WEBP);
            },
          );
        } finally {
          await context.close();
        }
      });

      test.describe("signed-in hubs", () => {
        let signedInContext: BrowserContext;
        let signedInPage: Page;

        test.beforeAll(async ({ browser }) => {
          test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "REQ-18-06: requires service role for local Supabase");
          signedInContext = await browser.newContext({
            viewport: { width, height: 900 },
            reducedMotion: "reduce",
          });
          signedInPage = await signedInContext.newPage();
          await loginWithPassword(signedInPage, e07ScreenshotTargets.trainerEmail);
        });

        test.afterAll(async () => {
          await signedInContext?.close();
        });

        test("pulpit", async () => {
          await captureStory18Screen(
            signedInPage,
            width,
            "pulpit",
            async () => {
              await signedInPage.goto("/pulpit?year=2026");
              await signedInPage.waitForURL(/\/pulpit/);
            },
            async () => {
              const promo = hubPromoLocator(signedInPage, "pulpit-promo-heading");
              await expect(
                promo.getByRole("heading", { level: 1, name: "Pulpit" }),
              ).toBeVisible();
              const art = hubArtLocator(promo, width);
              const webp =
                width >= 768
                  ? "/images/pulpit/pulpit.webp"
                  : "/images/pulpit/pulpit-mobile.webp";
              await expectWebpImageLoaded(art, webp);
            },
          );
        });

        test("raporty", async () => {
          await captureStory18Screen(
            signedInPage,
            width,
            "raporty",
            async () => {
              await signedInPage.goto("/reports?year=2026");
              await signedInPage.waitForURL(/\/reports/);
            },
            async () => {
              const promo = hubPromoLocator(signedInPage, "raporty-promo-heading");
              await expect(
                promo.getByRole("heading", { level: 1, name: "Raporty" }),
              ).toBeVisible();
              await expectWebpImageLoaded(
                hubArtLocator(promo, width),
                "/images/raporty/raporty.webp",
              );
            },
          );
        });

        test("moje-warsztaty", async () => {
          await captureStory18Screen(
            signedInPage,
            width,
            "moje-warsztaty",
            async () => {
              await signedInPage.goto("/months?year=2026");
              await signedInPage.waitForURL(/\/months/);
            },
            async () => {
              const promo = hubPromoLocator(signedInPage, "moje-warsztaty-promo-heading");
              await expect(
                promo.getByRole("heading", { level: 1, name: "Moje warsztaty" }),
              ).toBeVisible();
              const webp =
                width >= 768
                  ? "/images/warsztaty/warsztaty.webp"
                  : "/images/warsztaty/warsztaty-mobile.webp";
              await expectWebpImageLoaded(hubArtLocator(promo, width), webp);
            },
          );
        });

        test("rozliczenia", async () => {
          await captureStory18Screen(
            signedInPage,
            width,
            "rozliczenia",
            async () => {
              await signedInPage.goto("/settlements");
              await signedInPage.waitForURL(/\/settlements/);
            },
            async () => {
              const promo = hubPromoLocator(signedInPage, "settlements-promo-heading");
              await expect(
                promo.getByRole("heading", { level: 1, name: SETTLEMENTS_PAGE_TITLE }),
              ).toBeVisible();
              await expectWebpImageLoaded(
                hubArtLocator(promo, width),
                "/images/rozliczenia/rozliczenia.webp",
              );
            },
          );
        });
      });
    });
  }
});