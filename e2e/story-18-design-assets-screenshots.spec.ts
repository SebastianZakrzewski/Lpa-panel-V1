import { expect, test, type Page } from "@playwright/test";

import { SETTLEMENTS_PAGE_TITLE } from "../features/settlements/domain/settlement-messages";
import {
  createFacilityFixture,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
const WIDTHS = [1280, 390] as const;

type Story18ScreenshotContext = {
  trainerEmail: string;
  trainerUserId: string;
  facilityId: string;
};

type Story18Screen = {
  slug: string;
  prepare: (page: Page, ctx: Story18ScreenshotContext) => Promise<void>;
  assert: (page: Page) => Promise<void>;
};

const SCREENS: Story18Screen[] = [
  {
    slug: "pulpit",
    prepare: async (page, ctx) => {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(ctx.trainerEmail);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);
      await page.goto("/pulpit?year=2026");
      await page.waitForURL(/\/pulpit/);
    },
    assert: async (page) => {
      const promo = page.locator('section[aria-labelledby="pulpit-promo-heading"]');
      await expect(promo.getByRole("heading", { level: 1, name: "Pulpit" })).toBeVisible();
    },
  },
  {
    slug: "raporty",
    prepare: async (page, ctx) => {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(ctx.trainerEmail);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);
      await page.goto("/reports?year=2026");
      await page.waitForURL(/\/reports/);
    },
    assert: async (page) => {
      await expect(page.getByRole("heading", { level: 1, name: "Raporty" })).toBeVisible();
    },
  },
  {
    slug: "moje-warsztaty",
    prepare: async (page, ctx) => {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(ctx.trainerEmail);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);
      await page.goto("/months?year=2026");
      await page.waitForURL(/\/months/);
    },
    assert: async (page) => {
      await expect(
        page.getByRole("heading", { level: 1, name: "Moje warsztaty" }),
      ).toBeVisible();
    },
  },
  {
    slug: "rozliczenia",
    prepare: async (page, ctx) => {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(ctx.trainerEmail);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);
      await page.goto("/settlements");
      await page.waitForURL(/\/settlements/);
    },
    assert: async (page) => {
      await expect(
        page.getByRole("heading", { level: 1, name: SETTLEMENTS_PAGE_TITLE }),
      ).toBeVisible();
    },
  },
  {
    slug: "login-gate",
    prepare: async (page) => {
      await page.goto("/login");
      await page.waitForURL(/\/login/);
    },
    assert: async (page) => {
      await expect(page.getByRole("button", { name: "Zaloguj" })).toBeVisible();
      await expect(page.locator('input[name="email"]')).toBeVisible();
    },
  },
];

const SIGNED_IN_SCREENS = SCREENS.filter((screen) => screen.slug !== "login-gate");
const LOGIN_SCREEN = SCREENS.find((screen) => screen.slug === "login-gate");

async function captureStory18Screenshot(
  browser: import("@playwright/test").Browser,
  screen: Story18Screen,
  width: number,
  ctx: Story18ScreenshotContext,
) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  try {
    await screen.prepare(page, ctx);
    await screen.assert(page);
    await expect(page).toHaveScreenshot(`${screen.slug}-${width}.png`, {
      fullPage: true,
    });
  } finally {
    await context.close();
  }
}

test.describe("story 18 login gate screenshots", () => {
  test.describe.configure({ mode: "serial" });

  if (LOGIN_SCREEN) {
    for (const width of WIDTHS) {
      test(`login-gate @ ${width}px`, async ({ browser }) => {
        await captureStory18Screenshot(
          browser,
          LOGIN_SCREEN,
          width,
          { trainerEmail: "", trainerUserId: "", facilityId: "" },
        );
      });
    }
  }
});

test.describe("story 18 signed-in hub screenshots", () => {
  test.describe.configure({ mode: "serial" });
  test.setTimeout(180_000);

  let screenshotContext: Story18ScreenshotContext;

  test.beforeAll(async () => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "REQ-18-06: requires service role for local Supabase");
    const trainer = await createTrainerFixture();
    const facilityId = await createFacilityFixture(trainer, { name: "Placówka snapshot 18" });
    screenshotContext = {
      trainerEmail: trainer.email,
      trainerUserId: trainer.userId,
      facilityId,
    };
  });

  test.afterAll(async () => {
    if (!screenshotContext?.trainerUserId) {
      return;
    }
    const { cleanupTrainerAndFacilities } = await import("../tests/support/fixtures");
    await cleanupTrainerAndFacilities({
      userIds: [screenshotContext.trainerUserId],
      facilityIds: screenshotContext.facilityId ? [screenshotContext.facilityId] : [],
    });
  });

  for (const screen of SIGNED_IN_SCREENS) {
    for (const width of WIDTHS) {
      test(`${screen.slug} @ ${width}px`, async ({ browser }) => {
        test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "REQ-18-06: requires service role for local Supabase");
        await captureStory18Screenshot(browser, screen, width, screenshotContext);
      });
    }
  }
});