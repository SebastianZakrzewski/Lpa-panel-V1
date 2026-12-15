import { expect, test } from "@playwright/test";

import { latestConfirmationLink, submitSignup } from "./helpers/auth-signup";

const MOBILE = { width: 390, height: 844 };

test.describe("E02 trainer facilities @mobile", () => {
  test.use({ viewport: MOBILE });

  test("anonymous user is sent to login on /facilities (E02-REQ-06)", async ({
    page,
  }) => {
    await page.goto("/facilities");
    await expect(page).toHaveURL(/\/login/);
  });

  test("admin-only session sees Nie znaleziono on /facilities (E02-REQ-07)", async ({
    page,
  }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-202: requires service role to mint an admin-only user");

    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const email = `admin-only-${crypto.randomUUID()}@example.com`;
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

    await page.goto("/facilities");
    await expect(page.getByText("Nie znaleziono.")).toBeVisible();
  });

  test("trainer with no facilities sees empty list (E02-REQ-52)", async ({
    page,
  }) => {
    const email = `trainer-empty-${crypto.randomUUID()}@example.com`;
    const password = "haslo1234";
    await submitSignup(page, email, password);
    const confirmHref = await latestConfirmationLink(email);
    await page.goto(confirmHref);
    await page.waitForURL(/\/company/, { timeout: 30_000 });

    await page.goto("/facilities");
    await expect(page.getByText("Nie masz placówek.")).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByRole("link", { name: "Dodaj placówkę" })).toBeVisible();
  });

  test("mobile save shows Niekompletna chip on new row (E02-REQ-90)", async ({
    page,
  }) => {
    const email = `trainer-mobile-${crypto.randomUUID()}@example.com`;
    const password = "haslo1234";
    await submitSignup(page, email, password);
    const confirmHref = await latestConfirmationLink(email);
    await page.goto(confirmHref);
    await page.waitForURL(/\/company/, { timeout: 30_000 });

    await page.goto("/facilities/new");
    await page.locator('input[name="name"]').fill("Placówka przykładowa A");
    await page.locator('select[name="kind"]').selectOption("school");
    await page.getByRole("button", { name: "Zapisz placówkę" }).click();
    await expect(page.getByText("Placówka zapisana.")).toBeVisible();

    await page.goto("/facilities");
    await expect(page.getByText("Niekompletna")).toBeVisible({ timeout: 30_000 });
  });

  test("trainer B sees Nie znaleziono for trainer A facility id (E02-REQ-07)", async ({
    page,
  }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "SEL-202: requires service role to seed cross-trainer row");

    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const password = "haslo1234";
    const emailA = `trainer-a-${crypto.randomUUID()}@example.com`;
    const emailB = `trainer-b-${crypto.randomUUID()}@example.com`;

    const { data: userA } = await admin.auth.admin.createUser({
      email: emailA,
      password,
      email_confirm: true,
      user_metadata: { app: "lpa", signup_source: "lpa_panel" },
    });
    await admin.auth.admin.createUser({
      email: emailB,
      password,
      email_confirm: true,
      user_metadata: { app: "lpa", signup_source: "lpa_panel" },
    });
    await new Promise((r) => setTimeout(r, 500));

    const { data: facility, error: facilityError } = await admin
      .schema("lpa")
      .from("facilities")
      .insert({
        name: "Placówka A",
        kind: "school",
        owner_trainer_id: userA!.user!.id,
        city: "Miasto",
        postal_code: "00-000",
        phone: "123",
      })
      .select("id")
      .single();
    expect(facilityError).toBeNull();

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(emailB);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await page.waitForURL(/\/months|\/company/, { timeout: 30_000 });

    await page.goto(`/facilities/${facility!.id}`);
    await expect(page.getByText("Nie znaleziono.")).toBeVisible();
    await expect(page.getByText("Placówka A")).not.toBeVisible();
  });
});