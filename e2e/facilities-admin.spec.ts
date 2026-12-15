import { expect, test } from "@playwright/test";

import { latestConfirmationLink, submitSignup } from "./helpers/auth-signup";

const DESKTOP = { width: 1280, height: 800 };
const NARROW = { width: 800, height: 800 };

async function createAdminSession(page: import("@playwright/test").Page) {
  test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-203: requires service role for admin user");

  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
  const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const email = `admin-facilities-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  const { data: created } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  const userId = created.user!.id;
  const { error: roleError } = await admin
    .schema("lpa")
    .from("user_roles")
    .insert({ user_id: userId, role: "admin" });
  expect(roleError).toBeNull();

  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/admin/, { timeout: 30_000 });
}

test.describe("E02 admin facilities @desktop", () => {
  test.use({ viewport: DESKTOP });

  test("trainer session sees Nie znaleziono on /admin/facilities (E02-REQ-93, 94)", async ({
    page,
  }) => {
    const email = `trainer-admin-deny-${crypto.randomUUID()}@example.com`;
    const password = "haslo1234";
    await submitSignup(page, email, password);
    const confirmHref = await latestConfirmationLink(email);
    await page.goto(confirmHref);
    await page.waitForURL(/\/company/, { timeout: 30_000 });

    await page.goto("/facilities/new");
    await page.locator('input[name="name"]').fill("Własna placówka trenera");
    await page.locator('select[name="kind"]').selectOption("school");
    await page.getByRole("button", { name: "Zapisz placówkę" }).click();
    await expect(page.getByText("Placówka zapisana.")).toBeVisible();

    await page.goto("/admin/facilities");
    await expect(page.getByText("Nie znaleziono.")).toBeVisible();
    await expect(page.getByText("Własna placówka trenera")).not.toBeVisible();
  });

  test("admin sees company fallback, preview without save control (E02-REQ-91, 104, 109)", async ({
    page,
  }) => {
    await createAdminSession(page);
    await page.goto("/admin/facilities");
    await expect(page.getByRole("heading", { name: "Placówki" })).toBeVisible({
      timeout: 30_000,
    });
    const sampleARow = page.getByRole("button", { name: /Placówka przykładowa A/ });
    await page.goto("/admin/facilities?page=2");
    await expect(page.getByText("Strona 2 z")).toBeVisible();
    await expect(sampleARow).toBeVisible();
    const seedThreeRow = page.getByRole("button", { name: /Placówka seed 3/ });
    await expect(
      seedThreeRow.getByText("Profil bez nazwy firmy", { exact: true }),
    ).toBeVisible();
    await sampleARow.click();
    await expect(page.getByLabel("Podgląd placówki")).toBeVisible();
    await expect(page.getByText("Firma przykładowa A")).toBeVisible();
    await expect(page.getByRole("button", { name: "Zapisz placówkę" })).not.toBeVisible();
    await expect(page.getByText("Raport")).not.toBeVisible();
  });

  test("desktop preview column closes on Esc and returns focus (E02-REQ-113, 114, 115)", async ({
    page,
  }) => {
    await createAdminSession(page);
    await page.goto("/admin/facilities?page=2");
    await expect(page.getByText("Strona 2 z")).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 120));
    const scrollY = await page.evaluate(() => window.scrollY);
    const row = page.getByRole("button", { name: /Placówka przykładowa A/ });
    await row.click();
    await expect(page.getByLabel("Podgląd placówki")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByLabel("Podgląd placówki")).not.toBeVisible();
    await expect(row).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
  });
});

test.describe("E02 admin facilities @narrow", () => {
  test.use({ viewport: NARROW });

  test("narrow viewport opens full-width overlay (E02-REQ-116, 117, 118)", async ({
    page,
  }) => {
    await createAdminSession(page);
    await page.goto("/admin/facilities?page=2");
    await expect(page.getByText("Strona 2 z")).toBeVisible();
    const card = page.getByRole("button", { name: /Placówka przykładowa A/ });
    await card.click();
    const dialog = page.getByRole("dialog", { name: "Podgląd placówki" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(card).toBeFocused();
  });
});