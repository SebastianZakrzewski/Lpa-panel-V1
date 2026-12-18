import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

function stripQuotedEnv(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.replace(/^["']|["']$/g, "") || undefined;
}

function resolveLocalSupabaseAdmin() {
  const url = stripQuotedEnv(
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
      process.env.API_URL ??
      process.env.SUPABASE_URL,
  );
  const serviceKey = stripQuotedEnv(
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SERVICE_ROLE_KEY,
  );
  if (!url?.includes("127.0.0.1") || !serviceKey?.startsWith("eyJ")) {
    throw new Error("Local Supabase required for story 22 menu e2e fixtures");
  }
  return { url, serviceKey };
}

async function createConfirmedTrainer(email: string, password: string) {
  const { url, serviceKey } = resolveLocalSupabaseAdmin();
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { app: "lpa", signup_source: "lpa_panel" },
  });
  expect(error).toBeNull();
  return data.user!.id;
}

async function createDualRoleUser(email: string, password: string) {
  const userId = await createConfirmedTrainer(email, password);
  const { url, serviceKey } = resolveLocalSupabaseAdmin();
  const admin = createClient(url, serviceKey);
  const { error } = await admin.schema("lpa").from("user_roles").insert({
    user_id: userId,
    role: "admin",
  });
  expect(error).toBeNull();
  return userId;
}

async function signIn(page: import("@playwright/test").Page, email: string, password: string) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await expect(page).toHaveURL(/\/pulpit/);
}

function trainerMobileMenu(page: import("@playwright/test").Page) {
  return page.getByRole("dialog", { name: "Menu", exact: true });
}

test.describe("story 22 phone menu parity @390", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "REQ-22-06: trainer-mobile Menu rows");
  });

  test("dual-role Menu shows identity, role switch, Profil, Wyloguj (REQ-22-06, REQ-22-07)", async ({
    page,
  }) => {
    const email = `story22-dual-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createDualRoleUser(email, password);
    await signIn(page, email, password);

    await page.getByRole("button", { name: "Menu", exact: true }).click();
    const menu = trainerMobileMenu(page);
    await expect(menu).toBeVisible();
    await expect(menu.getByText(email, { exact: true })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Mój raport", exact: true })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Administracja", exact: true })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Profil", exact: true })).toBeVisible();
    await expect(menu.getByRole("button", { name: "Wyloguj", exact: true })).toBeVisible();
  });

  test("trainer-only Menu omits role switch rows (REQ-22-06)", async ({ page }) => {
    const email = `story22-single-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createConfirmedTrainer(email, password);
    await signIn(page, email, password);

    await page.getByRole("button", { name: "Menu", exact: true }).click();
    const menu = trainerMobileMenu(page);
    await expect(menu.getByText(email, { exact: true })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Profil", exact: true })).toBeVisible();
    await expect(menu.getByRole("button", { name: "Wyloguj", exact: true })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Mój raport", exact: true })).toHaveCount(0);
    await expect(menu.getByRole("link", { name: "Administracja", exact: true })).toHaveCount(0);
  });

  test("choosing Profil closes the sheet and navigates (REQ-22-08)", async ({ page }) => {
    const email = `story22-nav-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createConfirmedTrainer(email, password);
    await signIn(page, email, password);

    await page.getByRole("button", { name: "Menu", exact: true }).click();
    const menu = trainerMobileMenu(page);
    await menu.getByRole("link", { name: "Profil", exact: true }).click();
    await page.waitForURL(/\/company/);
    await expect(page.getByRole("dialog", { name: "Menu", exact: true })).toHaveCount(0);
  });

  test("dual-role Administracja row closes the sheet (REQ-22-08)", async ({ page }) => {
    const email = `story22-admin-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createDualRoleUser(email, password);
    await signIn(page, email, password);

    await page.getByRole("button", { name: "Menu", exact: true }).click();
    const menu = trainerMobileMenu(page);
    await menu.getByRole("link", { name: "Administracja", exact: true }).click();
    await page.waitForURL(/\/admin/);
    await expect(page.getByRole("dialog", { name: "Menu", exact: true })).toHaveCount(0);
  });

  test("phone hub banner loads responsive WebP hero art (REQ-22-09)", async ({ page }) => {
    const email = `story22-webp-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createConfirmedTrainer(email, password);
    await signIn(page, email, password);

    await page.goto("/months");
    const banner = page.locator("section[aria-labelledby='moje-warsztaty-promo-heading']");
    const heroImage = banner.locator("picture img").or(banner.locator("> img")).first();
    await expect(heroImage).toBeVisible();
    await expect
      .poll(async () => {
        const src = await heroImage.evaluate((img: HTMLImageElement) => img.currentSrc || img.src);
        return src;
      })
      .toMatch(/\.webp/i);
    const naturalWidth = await heroImage.evaluate((img: HTMLImageElement) => img.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);
  });
});