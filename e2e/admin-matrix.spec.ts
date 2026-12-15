import { expect, test } from "@playwright/test";

import { submitSignup } from "./helpers/auth-signup";

const DESKTOP = { width: 1280, height: 800 };
const NARROW = { width: 800, height: 800 };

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

function skipUnlessAdminDesktop(testInfo: import("@playwright/test").TestInfo) {
  test.skip(testInfo.project.name !== "admin-desktop", "SEL-210: admin-desktop project only");
}

test.describe("E06 admin matrix @desktop", () => {
  test.use({ viewport: DESKTOP });

  test("trainer session sees Nie znaleziono on /admin/matrix (E06-REQ-05, 06)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    const email = `trainer-matrix-deny-${crypto.randomUUID()}@example.com`;
    const password = "haslo1234";
    await submitSignup(page, email, password);
    await page.goto("/admin/matrix?month=2026-05");
    await expect(page.getByText("Nie znaleziono.")).toBeVisible();
  });

  test("admin sees matrix table and Otwórz returns focus (E06-REQ-20, 32, 43)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    await createAdminSession(page);
    await page.goto("/admin/matrix?month=2026-05");
    await page.waitForURL(/\/admin\/matrix/, { timeout: 30_000 });
    await expect(page.getByRole("table")).toBeVisible();
    const openLink = page.getByRole("button", { name: "Otwórz" }).first();
    if (await openLink.isVisible()) {
      await openLink.focus();
      await openLink.click();
      await page.getByRole("button", { name: "Zamknij" }).click();
      await expect(openLink).toBeFocused();
    }
  });

  test("narrow viewport shows cards (E06-REQ-22, 68)", async ({ page }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    await page.setViewportSize(NARROW);
    await createAdminSession(page);
    await page.goto("/admin/matrix?month=2026-05");
    await page.waitForURL(/\/admin\/matrix/, { timeout: 30_000 });
    await expect(page.getByRole("list").first()).toBeVisible();
  });
});