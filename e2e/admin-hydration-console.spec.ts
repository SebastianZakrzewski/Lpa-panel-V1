import { expect, test } from "@playwright/test";

const ADMIN_ROUTES = [
  "/admin?month=2026-04",
  "/admin/matrix?month=2026-04",
  "/admin/trainers?month=2026-04",
  "/admin/export?month=2026-04",
] as const;

function isHydrationOrPageError(text: string): boolean {
  return (
    /Minified React error #418/i.test(text) ||
    /Hydration failed/i.test(text) ||
    /did not match/i.test(text)
  );
}

async function createAdminSession(page: import("@playwright/test").Page) {
  test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-210: requires service role for admin user");

  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
  const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const email = `admin-hydration-${crypto.randomUUID()}@example.com`;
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
  test.skip(testInfo.project.name !== "admin-desktop", "SEL-210: admin-desktop only");
}

test.describe("B2-2 admin hydration console @desktop", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    await createAdminSession(page);
  });

  test("no hydration or page errors on core /admin routes", async ({ page }) => {
    const failures: string[] = [];

    page.on("pageerror", (error) => {
      failures.push(error.message);
    });
    page.on("console", (message) => {
      if (message.type() === "error") {
        failures.push(message.text());
      }
    });

    for (const route of ADMIN_ROUTES) {
      await page.goto(route);
      if (route.startsWith("/admin/matrix")) {
        await page.waitForURL(/\/admin\/matrix\?month=2026-04/, { timeout: 30_000 });
      } else if (route.startsWith("/admin/trainers")) {
        await page.waitForURL(/\/admin\/trainers\?month=2026-04/, { timeout: 30_000 });
      } else if (route.startsWith("/admin/export")) {
        await page.waitForURL(/\/admin\/export\?month=2026-04/, { timeout: 30_000 });
      } else {
        await page.waitForURL(/\/admin\?month=2026-04/, { timeout: 30_000 });
      }
      await expect(page.locator("main h1")).toHaveCount(1);
    }

    expect(failures.filter(isHydrationOrPageError)).toEqual([]);
  });
});