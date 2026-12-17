import { expect, test } from "@playwright/test";
import ExcelJS from "exceljs";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

const DESKTOP = { width: 1280, height: 800 };

async function createAdminSession(page: import("@playwright/test").Page) {
  test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-211: requires service role");

  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
  const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const email = `admin-export-e2e-${crypto.randomUUID()}@example.com`;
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
  return admin;
}

function skipUnlessAdminDesktop(testInfo: import("@playwright/test").TestInfo) {
  test.skip(testInfo.project.name !== "admin-desktop", "SEL-211: admin-desktop only");
}

test.describe("E06 admin export @desktop", () => {
  test.use({ viewport: DESKTOP });

  test("one-click summary download includes scoped trainer rows (E06-REQ-80,82,83,119,120)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    const trainer = await createTrainerFixture();
    const serviceAdmin = await createAdminSession(page);
    const monthQuery = "2026-04";
    const monthIso = `${monthQuery}-01`;
    try {
      await serviceAdmin
        .schema("lpa")
        .from("trainers")
        .update({ company_name: "e2e-export-brak" })
        .eq("id", trainer.userId);

      await page.goto(`/admin/trainers?month=${monthQuery}&status=zlozony`);
      await page.waitForURL(new RegExp(`/admin/trainers\\?month=${monthQuery}`), {
        timeout: 30_000,
      });

      const downloadPromise = page.waitForEvent("download");
      await page
        .getByRole("button", { name: "Pobierz zestawienie trenerów .xlsx", exact: true })
        .click();
      const download = await downloadPromise;
      const path = await download.path();
      expect(path).toBeTruthy();
      if (!path) {
        return;
      }

      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(path);
      const rows = workbook.worksheets[0]?.getSheetValues().slice(2) ?? [];
      const fixtureRow = rows.find(
        (row) => Array.isArray(row) && String(row[1] ?? "").includes("e2e-export-brak"),
      ) as ExcelJS.CellValue[] | undefined;
      expect(fixtureRow?.[6]).toBe("Brak");
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("trainer export route returns empty body (E06-REQ-78)", async ({ page }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    const trainer = await createTrainerFixture();
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/(months|company|pulpit)/, { timeout: 30_000 });
      const response = await page.request.get("/api/exports/workshops?month=2026-04-01");
      expect(response.status()).toBe(404);
      expect((await response.body()).length).toBe(0);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("command menu export item scoped to Menu poleceń dialog (E06-REQ-95,96)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    await createAdminSession(page);
    await page.goto("/admin?month=2026-04");
    await page.waitForURL(/\/admin\?month=2026-04/, { timeout: 30_000 });
    await page.getByRole("button", { name: "Menu poleceń", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Menu poleceń", exact: true });
    await expect(
      dialog.getByRole("button", {
        name: "Pobierz listę warsztatów .xlsx",
        exact: true,
      }),
    ).toBeEnabled();
  });

  test("command menu Eksport raportów links to /admin/export with month (REQ-23-03)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    await createAdminSession(page);
    await page.goto("/admin?month=2026-04");
    await page.waitForURL(/\/admin\?month=2026-04/, { timeout: 30_000 });
    await page.getByRole("button", { name: "Menu poleceń", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Menu poleceń", exact: true });
    await dialog.getByPlaceholder("Szukaj").fill("Eksport");
    const exportLink = dialog.getByRole("link", { name: "Eksport raportów", exact: true });
    await expect(exportLink).toBeVisible();
    await expect(exportLink).toHaveAttribute("href", "/admin/export?month=2026-04");
  });
});