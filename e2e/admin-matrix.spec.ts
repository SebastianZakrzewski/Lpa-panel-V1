import { expect, test } from "@playwright/test";

import { ADMIN_MATRIX_CAPTION } from "../features/admin/domain/admin-messages";
import { seedAdminMatrixMonthPair } from "./helpers/admin-matrix-data";
import { resolveE2eTimingMonthQueries } from "./support/e04-timing-months";
import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

const DESKTOP = { width: 1280, height: 800 };
/** Above AdminMatrixList DESKTOP_MIN (1024); exact 1024 can match mobile layout in CI. */
const SIDE_PREVIEW = { width: 1100, height: 800 };
const NARROW = { width: 800, height: 800 };
const REPORT_PREVIEW_REGION = "Odczyt raportu";
const PREVIEW_VISIBLE_MS = 15_000;
const MATRIX_CLIENT_READY = '[data-admin-matrix-client-ready="true"]';

async function createAdminSession(page: import("@playwright/test").Page) {
  test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-210: requires service role for admin user");

  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
  const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const email = `admin-matrix-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  const { data: created } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  const userId = created.user!.id;
  await admin.schema("lpa").from("user_roles").insert({ user_id: userId, role: "admin" });
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/admin/, { timeout: 30_000 });
}

async function loginTrainer(
  page: import("@playwright/test").Page,
  email: string,
) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/(months|company|pulpit)/, { timeout: 30_000 });
}

function skipUnlessAdminDesktop(testInfo: import("@playwright/test").TestInfo) {
  test.skip(testInfo.project.name !== "admin-desktop", "SEL-210: admin-desktop project only");
}

function matrixUrl(monthQuery: string, pageNum?: number) {
  const pagePart = pageNum ? `&page=${pageNum}` : "";
  return `/admin/matrix?month=${monthQuery}${pagePart}`;
}

function matrixSubmittedOpenButton(
  page: import("@playwright/test").Page,
  companyLabel: string,
) {
  const grid = page.getByRole("grid", { name: ADMIN_MATRIX_CAPTION });
  const row = grid.getByRole("row").filter({ hasText: companyLabel });
  return row.getByRole("button", { name: "Otwórz" });
}

async function expectReportPreviewVisible(page: import("@playwright/test").Page) {
  await expect(page.getByRole("region", { name: REPORT_PREVIEW_REGION })).toBeVisible({
    timeout: PREVIEW_VISIBLE_MS,
  });
}

async function waitForMatrixClientReady(page: import("@playwright/test").Page) {
  await expect(page.locator(MATRIX_CLIENT_READY)).toBeVisible({ timeout: PREVIEW_VISIBLE_MS });
}

async function clickMatrixZamknij(page: import("@playwright/test").Page) {
  const closeBtn = page.getByRole("button", { name: "Zamknij" });
  await expect(closeBtn).toBeVisible({ timeout: PREVIEW_VISIBLE_MS });
  await closeBtn.click();
}

async function openSubmittedReportPreview(
  page: import("@playwright/test").Page,
  companyLabel: string,
) {
  await waitForMatrixClientReady(page);
  await expect(page.getByRole("grid", { name: ADMIN_MATRIX_CAPTION })).toBeVisible();
  const openBtn = matrixSubmittedOpenButton(page, companyLabel);
  await expect(openBtn).toBeVisible();
  await openBtn.click();
  await expectReportPreviewVisible(page);
}

test.describe("E06 admin matrix @desktop", () => {
  test.use({ viewport: DESKTOP });

  test("anonymous user is sent to login from /admin/matrix (E06-REQ-07)", async ({ page }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    await page.goto(matrixUrl("2026-05"));
    await page.waitForURL(/\/login/, { timeout: 30_000 });
  });

  test("trainer session sees Nie znaleziono on /admin/matrix (E06-REQ-05, E06-REQ-06)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
  test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-210: requires service role for trainer fixture");

    const trainer = await createTrainerFixture();
    try {
      await loginTrainer(page, trainer.email);
      await page.goto(matrixUrl("2026-05"));
      await page.waitForURL(/\/admin\/matrix/, { timeout: 30_000 });
      await expect(page.getByText("Nie znaleziono.")).toBeVisible();
      await expect(page.getByRole("grid", { name: ADMIN_MATRIX_CAPTION })).not.toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("submitted report opens with body; draft cell hides workshop body (E06-REQ-32, E06-REQ-29, E06-REQ-73)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-210: requires service role for matrix seed");

    const { onTimeMonthQuery } = resolveE2eTimingMonthQueries();
    const monthIso = `${onTimeMonthQuery}-01`;
    const seed = await seedAdminMatrixMonthPair(monthIso, onTimeMonthQuery);
    try {
      await createAdminSession(page);
      await page.goto(matrixUrl(onTimeMonthQuery));
      await page.waitForURL(new RegExp(`/admin/matrix\\?month=${onTimeMonthQuery}`), {
        timeout: 30_000,
      });
      const openBtn = matrixSubmittedOpenButton(page, seed.submitted.companyLabel);
      await openBtn.focus();
      await openSubmittedReportPreview(page, seed.submitted.companyLabel);
      const preview = page.getByRole("region", { name: REPORT_PREVIEW_REGION });
      await expect(preview.getByText(seed.submitted.facilityName)).toBeVisible();
      const workshopItem = preview
        .locator("li")
        .filter({ hasText: seed.submitted.facilityName });
      await expect(
        workshopItem.getByText(String(seed.submitted.children), { exact: true }),
      ).toBeVisible();

      const grid = page.getByRole("grid", { name: ADMIN_MATRIX_CAPTION });
      const draftRow = grid.getByRole("row").filter({ hasText: seed.draft.companyLabel });
      await expect(draftRow.getByText("Szkic. Treść jest niewidoczna.")).toBeVisible();
      await expect(draftRow.getByText(seed.draft.hiddenFacilityName)).not.toBeVisible();
      await expect(draftRow.getByRole("button", { name: "Otwórz" })).toHaveCount(0);
    } finally {
      await seed.cleanup();
    }
  });

  test("Otwórz returns focus after Zamknij (E06-REQ-43, E06-REQ-20)", async ({ page }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-210: requires service role for matrix seed");

    const { onTimeMonthQuery } = resolveE2eTimingMonthQueries();
    const monthIso = `${onTimeMonthQuery}-01`;
    const seed = await seedAdminMatrixMonthPair(monthIso, onTimeMonthQuery);
    try {
      await createAdminSession(page);
      await page.goto(matrixUrl(onTimeMonthQuery));
      await page.waitForURL(new RegExp(`/admin/matrix\\?month=${onTimeMonthQuery}`), {
        timeout: 30_000,
      });

      const openBtn = matrixSubmittedOpenButton(page, seed.submitted.companyLabel);
      await openBtn.focus();
      await openSubmittedReportPreview(page, seed.submitted.companyLabel);
      await clickMatrixZamknij(page);
      await expect(openBtn).toBeFocused();
    } finally {
      await seed.cleanup();
    }
  });

  test("Esc closes preview and returns focus to the cell (E06-REQ-43)", async ({ page }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-210: requires service role for matrix seed");

    const { onTimeMonthQuery } = resolveE2eTimingMonthQueries();
    const monthIso = `${onTimeMonthQuery}-01`;
    const seed = await seedAdminMatrixMonthPair(monthIso, onTimeMonthQuery);
    try {
      await createAdminSession(page);
      await page.goto(matrixUrl(onTimeMonthQuery));
      await page.waitForURL(new RegExp(`/admin/matrix\\?month=${onTimeMonthQuery}`), {
        timeout: 30_000,
      });

      const openBtn = matrixSubmittedOpenButton(page, seed.submitted.companyLabel);
      await openBtn.focus();
      await openSubmittedReportPreview(page, seed.submitted.companyLabel);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("region", { name: REPORT_PREVIEW_REGION })).not.toBeVisible();
      await expect(openBtn).toBeFocused();
    } finally {
      await seed.cleanup();
    }
  });

  test("command menu navigates to macierz (E06-REQ-55, E06-REQ-54)", async ({ page }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-210: requires service role for admin user");

    const { onTimeMonthQuery } = resolveE2eTimingMonthQueries();
    await createAdminSession(page);
    await page.goto(`/admin?month=${onTimeMonthQuery}`);
    await page.waitForURL(new RegExp(`/admin\\?month=${onTimeMonthQuery}`), { timeout: 30_000 });
    await expect(page.getByRole("button", { name: "Menu poleceń" })).toBeVisible();

    await page.keyboard.press("Control+K");
    const commandMenu = page.getByRole("dialog", { name: "Menu poleceń" });
    await expect(commandMenu).toBeVisible();
    await commandMenu.getByRole("link", { name: "Macierz", exact: true }).click();
    await page.waitForURL(new RegExp(`/admin/matrix\\?month=${onTimeMonthQuery}`), {
      timeout: 30_000,
    });
  });

  test("at desktop breakpoint side preview does not trap focus (E06-REQ-74)", async ({ page }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-210: requires service role for matrix seed");

    await page.setViewportSize(SIDE_PREVIEW);
    const { onTimeMonthQuery } = resolveE2eTimingMonthQueries();
    const monthIso = `${onTimeMonthQuery}-01`;
    const seed = await seedAdminMatrixMonthPair(monthIso, onTimeMonthQuery);
    try {
      await createAdminSession(page);
      await page.goto(matrixUrl(onTimeMonthQuery));
      await page.waitForURL(new RegExp(`/admin/matrix\\?month=${onTimeMonthQuery}`), {
        timeout: 30_000,
      });

      await openSubmittedReportPreview(page, seed.submitted.companyLabel);
      const previewRegion = page.getByRole("region", { name: REPORT_PREVIEW_REGION });
      await expect(page.getByRole("button", { name: "Zamknij" })).toBeFocused({
        timeout: PREVIEW_VISIBLE_MS,
      });

      await page.keyboard.press("Tab");
      const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? "");
      expect(activeTag).not.toBe("BODY");
      const focusStillInPreview = await previewRegion.evaluate((region) =>
        region.contains(document.activeElement),
      );
      expect(focusStillInPreview).toBe(true);
    } finally {
      await seed.cleanup();
    }
  });

  test("narrow viewport shows cards; Esc returns focus to card (E06-REQ-22, E06-REQ-68)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-210: requires service role for matrix seed");

    await page.setViewportSize(NARROW);
    const { onTimeMonthQuery } = resolveE2eTimingMonthQueries();
    const monthIso = `${onTimeMonthQuery}-01`;
    const seed = await seedAdminMatrixMonthPair(monthIso, onTimeMonthQuery);
    try {
      await createAdminSession(page);
      await page.goto(matrixUrl(onTimeMonthQuery));
      await page.waitForURL(new RegExp(`/admin/matrix\\?month=${onTimeMonthQuery}`), {
        timeout: 30_000,
      });

      await waitForMatrixClientReady(page);
      const card = page.getByRole("listitem").filter({
        hasText: seed.submitted.companyLabel,
      });
      await expect(card).toBeVisible();
      const openBtn = card.getByRole("button", { name: "Otwórz" });
      await openBtn.focus();
      await openBtn.click();
      await expect(page.getByRole("button", { name: "Zamknij" })).toBeVisible({
        timeout: PREVIEW_VISIBLE_MS,
      });
      await page.keyboard.press("Escape");
      await expect(openBtn).toBeFocused();
    } finally {
      await seed.cleanup();
    }
  });
});