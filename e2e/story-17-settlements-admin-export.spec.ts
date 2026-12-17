import { expect, test } from "@playwright/test";

import { ADMIN_NAV_EXPORT } from "../features/admin/domain/admin-messages";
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
  await page.waitForURL(/\/admin/, { timeout: 30_000 });
}

async function loginTrainer(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/(months|company|pulpit)/, { timeout: 30_000 });
}

function skipUnlessTrainerDesktop(testInfo: import("@playwright/test").TestInfo) {
  test.skip(testInfo.project.name !== "trainer-desktop", "SEL-217: trainer-desktop only");
}

function skipUnlessAdminDesktop(testInfo: import("@playwright/test").TestInfo) {
  test.skip(testInfo.project.name !== "admin-desktop", "SEL-217: admin-desktop only");
}

test.describe("story 17 settlements and admin export @desktop", () => {
  test.use({ viewport: DESKTOP });

  test("trainer session sees Nie znaleziono on /admin/export (REQ-17-08)", async ({
    page,
  }, testInfo) => {
    skipUnlessTrainerDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-217: requires service role");
    const trainer = await createTrainerFixture();
    try {
      await loginTrainer(page, trainer.email);
      await page.goto("/admin/export");
      await page.waitForURL(/\/admin\/export/, { timeout: 30_000 });
      await expect(page.getByText("Nie znaleziono.")).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("admin session opens export list page (REQ-17-09)", async ({ page }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    await createAdminOnlySession(page);
    await page.goto("/admin/export?month=2026-04");
    await page.waitForURL(/\/admin\/export\?month=2026-04/, { timeout: 30_000 });
    await expect(page.getByRole("heading", { name: ADMIN_NAV_EXPORT, exact: true })).toBeVisible();
    await expect(
      page.getByRole("table", { name: "Eksport raportów", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Pobierz listę warsztatów .xlsx", exact: true }),
    ).toHaveCount(0);
  });

  test("trainer session opens Rozliczenia hub (REQ-17-01)", async ({ page }, testInfo) => {
    skipUnlessTrainerDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-217: requires service role");
    const trainer = await createTrainerFixture();
    try {
      await loginTrainer(page, trainer.email);
      await page.goto("/settlements");
      await page.waitForURL(/\/settlements/, { timeout: 30_000 });
      await expect(
        page.getByRole("heading", { name: SETTLEMENTS_PAGE_TITLE, exact: true }),
      ).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("admin-only session redirects from /settlements to /admin (REQ-17-03)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    await createAdminOnlySession(page);
    await page.goto("/settlements");
    await page.waitForURL(/\/admin/, { timeout: 30_000 });
    await expect(
      page.getByRole("heading", { name: SETTLEMENTS_PAGE_TITLE, exact: true }),
    ).not.toBeVisible();
  });
});