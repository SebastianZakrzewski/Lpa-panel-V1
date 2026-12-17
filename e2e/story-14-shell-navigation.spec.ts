import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
import { ADMIN_NAV_EXPORT } from "../features/admin/domain/admin-messages";

async function loginTrainer(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/pulpit/, { timeout: 30_000 });
}

async function loginAdmin(page: import("@playwright/test").Page) {
  test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-214: requires service role");
  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
  const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const email = `story14-admin-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  const { data: created } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  await admin.schema("lpa").from("user_roles").insert({ user_id: created.user!.id, role: "admin" });
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/admin/, { timeout: 30_000 });
}

const DESKTOP = { width: 1280, height: 720 };
const MOBILE = { width: 390, height: 844 };

test.describe("story 14 shell and navigation", () => {
  test("desktop rail lists five destinations without Profil (REQ-14-01, REQ-14-02) @1280", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    const trainer = await createTrainerFixture();
    try {
      await loginTrainer(page, trainer.email);
      const railNav = page.getByRole("navigation", { name: "Trener" });
      for (const label of ["Pulpit", "Raporty", "Moje warsztaty", "Placówki", "Rozliczenia"]) {
        await expect(railNav.getByRole("link", { name: label, exact: true })).toHaveCount(1);
      }
      await expect(railNav.getByRole("link", { name: "Profil", exact: true })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Konto:", exact: false })).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("mobile Menu dialog lists rail destinations and Escape closes (REQ-14-04) @390", async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE);
    const trainer = await createTrainerFixture();
    try {
      await loginTrainer(page, trainer.email);
      await page.getByRole("button", { name: "Menu", exact: true }).click();
      const dialog = page.getByRole("dialog", { name: "Menu", exact: true });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("link", { name: "Rozliczenia", exact: true })).toHaveCount(1);
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("search dialog shows five rail labels without Profil (REQ-14-06) @1280", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    const trainer = await createTrainerFixture();
    try {
      await loginTrainer(page, trainer.email);
      await page.getByRole("button", { name: "Szukaj w panelu", exact: false }).click();
      const dialog = page.getByRole("dialog", { name: "Szukaj w panelu", exact: true });
      const listbox = dialog.getByRole("listbox", { name: "Wyniki", exact: true });
      await expect(listbox.getByRole("option", { name: "Pulpit", exact: true })).toHaveCount(1);
      await expect(listbox.getByRole("option", { name: "Rozliczenia", exact: true })).toHaveCount(1);
      await expect(listbox.getByRole("option", { name: "Profil", exact: true })).toHaveCount(0);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("notifications empty body (REQ-14-07) @1280", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    const trainer = await createTrainerFixture();
    try {
      await loginTrainer(page, trainer.email);
      await page.getByRole("button", { name: "Powiadomienia", exact: true }).click();
      const dialog = page.getByRole("dialog", { name: "Powiadomienia", exact: true });
      await expect(dialog.getByText("Brak nowych powiadomień.", { exact: true })).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("admin rail shows Eksport raportów (REQ-14-10) @1280", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "admin-desktop", "SEL-214: admin-desktop only");
    await page.setViewportSize(DESKTOP);
    await loginAdmin(page);
    const railNav = page.getByRole("navigation", { name: "Administrator", exact: true });
    await expect(railNav.getByRole("link", { name: ADMIN_NAV_EXPORT, exact: true })).toHaveCount(1);
  });
});