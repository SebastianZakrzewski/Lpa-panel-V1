import { expect, test } from "@playwright/test";

import { ADMIN_BLANK_PROFILE_DATA } from "../features/admin/domain/admin-messages";
import { latestConfirmationLink, submitSignup } from "./helpers/auth-signup";
import {
  insertNewestAdminFacility,
  insertNewestFacilityNoCompany,
  insertOldestAdminFacility,
} from "./helpers/admin-facilities-data";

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

function skipUnlessAdminDesktop(testInfo: import("@playwright/test").TestInfo) {
  test.skip(testInfo.project.name !== "admin-desktop", "SEL-203: admin facilities admin-desktop only");
}

test.describe("E02 admin facilities @desktop", () => {
  test.use({ viewport: DESKTOP });

  test("trainer session sees Nie znaleziono on /admin/facilities (E02-REQ-93, 94)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    const email = `trainer-admin-deny-${crypto.randomUUID()}@example.com`;
    const password = "haslo1234";
    await submitSignup(page, email, password);
    const confirmHref = await latestConfirmationLink(email);
    await page.goto(confirmHref);
    await page.waitForURL(/\/company/, { timeout: 30_000 });

    await page.goto("/facilities/new");
    await page.locator('input[name="name"]').fill("Własna placówka trenera");
    await page.getByRole("button", { name: /^Rodzaj\b/ }).click();
    await page.getByRole("option", { name: "Szkoła podstawowa", exact: true }).click();
    await page.getByRole("button", { name: "Zapisz placówkę" }).click();
    await page.waitForURL(/\/facilities$/);

    await page.goto("/admin/facilities");
    await expect(page.getByText("Nie znaleziono.")).toBeVisible();
    await expect(page.getByText("Własna placówka trenera")).not.toBeVisible();
  });

  test("admin sees profile blank fallback in list and company fallback in preview (E02-REQ-91, 104, 109)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-203: requires service role for fixtures");

    const fixture = await insertNewestFacilityNoCompany("E2E admin fallback");
    try {
      await createAdminSession(page);
      await page.goto("/admin/facilities");
      await expect(page.getByRole("heading", { name: "Placówki" })).toBeVisible({
        timeout: 30_000,
      });
      const rowButton = page.getByRole("button", { name: new RegExp(fixture.name) });
      const tableRow = page.getByRole("row").filter({ has: rowButton });
      await expect(rowButton).toBeVisible();
      await expect(
        tableRow.getByText(ADMIN_BLANK_PROFILE_DATA, { exact: true }),
      ).toBeVisible();
      await rowButton.click();
      const preview = page.getByLabel("Podgląd placówki");
      await expect(preview).toBeVisible();
      await expect(preview.getByText("Profil bez nazwy firmy")).toBeVisible();
      await expect(preview.getByRole("button", { name: "Zapisz placówkę" })).not.toBeVisible();
      await expect(preview.getByText("Raport")).not.toBeVisible();
    } finally {
      await fixture.cleanup();
    }
  });

  test("admin list pagination shows inserted oldest row on last page (E02-REQ-96, 101, 119)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-203: requires service role for fixtures");

    const fixture = await insertOldestAdminFacility("E2E admin oldest");
    try {
      await createAdminSession(page);
      await page.goto("/admin/facilities");
      await expect(page.getByRole("heading", { name: "Placówki" })).toBeVisible({
        timeout: 30_000,
      });
      const pager = page.getByText(/Strona \d+ z \d+/);
      await expect(pager).toBeVisible();
      const label = (await pager.textContent()) ?? "";
      const match = label.match(/Strona (\d+) z (\d+)/);
      expect(match).toBeTruthy();
      const lastPage = Number(match![2]);
      expect(lastPage).toBeGreaterThanOrEqual(1);
      await page.goto(`/admin/facilities?page=${lastPage}`);
      await expect(page.getByText(`Strona ${lastPage} z ${lastPage}`)).toBeVisible();
      await expect(page.getByRole("button", { name: new RegExp(fixture.name) })).toBeVisible();
    } finally {
      await fixture.cleanup();
    }
  });

  test("desktop preview column closes on Esc and returns focus (E02-REQ-113, 114, 115)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-203: requires service role for fixtures");

    const fixture = await insertNewestAdminFacility("E2E admin preview");
    try {
      await createAdminSession(page);
      await page.goto("/admin/facilities");
      await expect(page.getByRole("heading", { name: "Placówki" })).toBeVisible({
        timeout: 30_000,
      });
      await page.evaluate(() => window.scrollTo(0, 120));
      const scrollY = await page.evaluate(() => window.scrollY);
      const row = page.getByRole("button", { name: new RegExp(fixture.name) });
      await expect(row).toBeVisible();
      await row.click();
      await expect(page.getByLabel("Podgląd placówki")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByLabel("Podgląd placówki")).not.toBeVisible();
      await expect(row).toBeFocused();
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
    } finally {
      await fixture.cleanup();
    }
  });
});

test.describe("E02 admin facilities @narrow", () => {
  test.use({ viewport: NARROW });

  test("narrow viewport opens full-width overlay (E02-REQ-116, 117, 118)", async ({
    page,
  }, testInfo) => {
    skipUnlessAdminDesktop(testInfo);
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-203: requires service role for fixtures");

    const fixture = await insertNewestAdminFacility("E2E admin overlay");
    try {
      await createAdminSession(page);
      await page.goto("/admin/facilities");
      await expect(page.getByRole("heading", { name: "Placówki" })).toBeVisible({
        timeout: 30_000,
      });
      const card = page.getByRole("button", { name: new RegExp(fixture.name) });
      await expect(card).toBeVisible();
      await card.click();
      const dialog = page.getByRole("dialog", { name: "Podgląd placówki" });
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      await expect(card).toBeFocused();
    } finally {
      await fixture.cleanup();
    }
  });
});