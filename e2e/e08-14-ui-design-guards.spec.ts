import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

async function loginTrainer(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/pulpit/);
}

test.describe("E08-14 UI design route guards and hubs", () => {
  test("trainer receives not-found on /admin/export (REQ-06)", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-14-REQ-01: requires service role for local Supabase");

    const trainer = await createTrainerFixture();
    try {
      await loginTrainer(page, trainer.email);
      const response = await page.goto("/admin/export");
      expect(response?.status()).toBe(404);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("admin-only account receives not-found on /settlements (REQ-06)", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-14-REQ-01: requires service role for local Supabase");

    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const email = `admin-only-e08-14-${crypto.randomUUID()}@example.com`;
    const password = "haslo1234";
    const { data: created } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    const userId = created.user!.id;
    await admin.schema("lpa").from("user_roles").insert({ user_id: userId, role: "admin" });
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(email);
      await page.locator('input[name="password"]').fill(password);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/admin/, { timeout: 30_000 });
      const response = await page.goto("/settlements");
      expect(response?.status()).toBe(404);
    } finally {
      await admin.auth.admin.deleteUser(userId);
    }
  });

  test("Pulpit and Raporty show hub tagline at 1280 and 390 (REQ-07)", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-14-REQ-01: requires service role for local Supabase");

    const trainer = await createTrainerFixture();
    const tagline = "Każdy warsztat to początek nowej drogi.";
    try {
      await loginTrainer(page, trainer.email);
      for (const width of [1280, 390] as const) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/pulpit?year=2026");
        await expect(page.getByText(tagline)).toBeVisible();
        await page.goto("/reports?year=2026");
        await expect(page.getByText(tagline)).toBeVisible();
      }
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("December Pulpit hero uses WebP asset (W5, REQ-06)", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-14-REQ-01: requires service role for local Supabase");

    const trainer = await createTrainerFixture();
    try {
      await loginTrainer(page, trainer.email);
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/pulpit?year=2026");
      const hero = page.locator('.md\\:block img[src*="hero-12.webp"]');
      await expect(hero).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });
});