import { expect, test } from "@playwright/test";

import {
  ADMIN_EXPORT_ROW_SUMMARY,
  ADMIN_EXPORT_ROW_WORKSHOPS,
  ADMIN_NAV_EXPORT,
} from "../features/admin/domain/admin-messages";
import { SETTLEMENTS_PAGE_TITLE } from "../features/settlements/domain/settlement-messages";
import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

const DESKTOP = { width: 1280, height: 800 };

async function createAdminOnlySession(page: import("@playwright/test").Page) {
  test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-217: requires service role");

  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
  const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const email = `story-17-admin-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  const { data: created } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  const userId = created.user!.id;
  await service.schema("lpa").from("user_roles").insert({ user_id: userId, role: "admin" });
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/admin/);
}

async function loginTrainerMobile(page: import("@playwright/test").Page, email: string) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/pulpit/);
}

function skipUnlessTrainerMobile(testInfo: import("@playwright/test").TestInfo) {
  test.skip(testInfo.project.name !== "trainer-mobile", "SEL-217: trainer-mobile only");
}

function skipUnlessAdminDesktop(testInfo: import("@playwright/test").TestInfo) {
  test.skip(testInfo.project.name !== "admin-desktop", "SEL-217: admin-desktop only");
}

test.describe("story 17 settlements and admin export", () => {
  test("trainer session sees Nie znaleziono on /admin/export (REQ-17-08)", async ({
    page,
  }, testInfo) => {
    skipUnlessTrainerMobile(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-217: requires service role");
    const trainer = await createTrainerFixture();
    try {
      await loginTrainerMobile(page, trainer.email);
      await page.goto("/admin/export");
      await page.waitForURL(/\/admin\/export/);
      await expect(page.getByText("Nie znaleziono.", { exact: true })).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test.describe("admin export @desktop", () => {
    test.use({ viewport: DESKTOP });

    test("admin session opens export list page with workbook rows (REQ-17-09)", async ({
      page,
    }, testInfo) => {
      skipUnlessAdminDesktop(testInfo);
      await createAdminOnlySession(page);
      await page.goto("/admin/export?month=2026-04");
      await page.waitForURL(/\/admin\/export\?month=2026-04/);
      await expect(page.getByRole("heading", { name: ADMIN_NAV_EXPORT, exact: true })).toBeVisible();
      const exportGrid = page.getByRole("grid", { name: "Eksport raportów", exact: true });
      await expect(exportGrid).toBeVisible();
      await expect(exportGrid.getByText(ADMIN_EXPORT_ROW_WORKSHOPS, { exact: true })).toBeVisible();
      await expect(exportGrid.getByText(ADMIN_EXPORT_ROW_SUMMARY, { exact: true })).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Pobierz listę warsztatów .xlsx", exact: true }),
      ).toHaveCount(0);
    });

    test("admin export enables downloads for default month without month query (BUG-019)", async ({
      page,
    }, testInfo) => {
      skipUnlessAdminDesktop(testInfo);
      await createAdminOnlySession(page);
      await page.goto("/admin/export");
      await page.waitForURL(/\/admin\/export(?:\?|$)/);
      const exportGrid = page.getByRole("grid", { name: "Eksport raportów", exact: true });
      await expect(exportGrid).toBeVisible();
      await expect(
        exportGrid
          .getByRole("row")
          .filter({ hasText: ADMIN_EXPORT_ROW_WORKSHOPS })
          .getByRole("button", { name: "Pobierz", exact: true }),
      ).toBeEnabled();
      await expect(
        exportGrid
          .getByRole("row")
          .filter({ hasText: ADMIN_EXPORT_ROW_SUMMARY })
          .getByRole("button", { name: "Pobierz", exact: true }),
      ).toBeEnabled();
      await expect(page.getByText("Wybierz miesiąc, żeby pobrać plik.")).toHaveCount(0);
    });

    test("admin-only session redirects from /settlements to /admin (REQ-17-03)", async ({
      page,
    }, testInfo) => {
      skipUnlessAdminDesktop(testInfo);
      await createAdminOnlySession(page);
      await page.goto("/settlements");
      await page.waitForURL(/\/admin/);
      await expect(
        page.getByRole("heading", { name: SETTLEMENTS_PAGE_TITLE, exact: true }),
      ).not.toBeVisible();
    });
  });

  test("trainer session opens Rozliczenia hub (REQ-17-01)", async ({ page }, testInfo) => {
    skipUnlessTrainerMobile(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-217: requires service role");
    const trainer = await createTrainerFixture();
    try {
      await loginTrainerMobile(page, trainer.email);
      await page.getByRole("button", { name: "Menu", exact: true }).click();
      const menu = page.getByRole("dialog", { name: "Menu", exact: true });
      await menu.getByRole("link", { name: "Rozliczenia", exact: true }).click();
      await page.waitForURL(/\/settlements/);
      await expect(
        page.getByRole("heading", { name: SETTLEMENTS_PAGE_TITLE, exact: true }),
      ).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });
});