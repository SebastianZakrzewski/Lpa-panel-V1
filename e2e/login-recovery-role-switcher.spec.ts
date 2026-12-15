import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

function resolveMailpitUrl(): string {
  const fallback = "http://127.0.0.1:54324";
  const raw = process.env.MAILPIT_URL ?? process.env.INBUCKET_URL ?? fallback;
  return raw.trim().replace(/^["']|["']$/g, "") || fallback;
}

const MAILPIT_URL = resolveMailpitUrl();

type MailpitSearchResponse = {
  messages_count: number;
  messages: Array<{ ID: string }>;
};

type MailpitMessage = {
  HTML?: string;
  Text?: string;
};

function extractRecoveryHref(html: string): string {
  const match = html.match(/href="([^"]*auth\/confirm[^"]*flow=recovery[^"]*)"/i)
    ?? html.match(/href="([^"]*auth%2Fconfirm[^"]*flow%3Drecovery[^"]*)"/i);
  expect(match).toBeTruthy();
  return match![1]!.replace(/&amp;/g, "&");
}

async function recoveryMailCount(email: string): Promise<number> {
  const query = encodeURIComponent(`to:${email}`);
  const searchRes = await fetch(`${MAILPIT_URL}/api/v1/search?query=${query}`);
  if (!searchRes.ok) {
    throw new Error(`Mailpit search failed: ${searchRes.status}`);
  }
  const search = (await searchRes.json()) as MailpitSearchResponse;
  return search.messages_count;
}

async function latestRecoveryLink(
  email: string,
  minMessages = 1,
): Promise<string> {
  const query = encodeURIComponent(`to:${email}`);
  for (let i = 0; i < 40; i += 1) {
    const searchRes = await fetch(`${MAILPIT_URL}/api/v1/search?query=${query}`);
    if (searchRes.ok) {
      const search = (await searchRes.json()) as MailpitSearchResponse;
      if (search.messages_count >= minMessages) {
        const newest = search.messages[0];
        if (newest?.ID) {
          const msgRes = await fetch(`${MAILPIT_URL}/api/v1/message/${newest.ID}`);
          expect(msgRes.ok).toBeTruthy();
          const msg = (await msgRes.json()) as MailpitMessage;
          return extractRecoveryHref(msg.HTML ?? msg.Text ?? "");
        }
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Mailpit recovery mail not received");
}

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
    throw new Error("Local Supabase required for login e2e fixtures");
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

const CREDENTIALS_ERROR = "E-mail lub hasło jest niepoprawne." as const;

function loginFormAlert(page: Page) {
  return page.getByRole("alert").filter({ hasText: CREDENTIALS_ERROR });
}

function supabaseAuthCookieValue(cookies: { name: string; value: string }[]): string | undefined {
  return cookies.find((cookie) => cookie.name.includes("auth-token"))?.value;
}

function lastUsedRoleCookieNames(cookies: { name: string }[]): string[] {
  return cookies
    .map((cookie) => cookie.name)
    .filter((name) => /last.?used.?role|role.?preference|lpa[-_]?role/i.test(name));
}

async function expectNoLastUsedRoleCookie(page: Page) {
  const cookies = await page.context().cookies();
  expect(lastUsedRoleCookieNames(cookies)).toEqual([]);
}

test.describe("login, recovery, and role switcher", () => {
  test("mobile login shows the same credentials error for wrong password and unconfirmed email", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-201: mobile login specs");

    const email = `trener-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createConfirmedTrainer(email, password);

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill("zle-haslo1");
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(loginFormAlert(page)).toHaveText(CREDENTIALS_ERROR);

    const unconfirmed = `niepotw-${Date.now()}@example.com`;
    const { url, serviceKey } = resolveLocalSupabaseAdmin();
    const admin = createClient(url, serviceKey);
    await admin.auth.admin.createUser({
      email: unconfirmed,
      password,
      email_confirm: false,
    });

    await page.locator('input[name="email"]').fill(unconfirmed);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(loginFormAlert(page)).toHaveText(CREDENTIALS_ERROR);
    await expect(page.getByText("niepotwierdzon", { exact: false })).toHaveCount(0);
  });

  test("mobile login opens /months for a confirmed trainer", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-201: mobile login specs");
    const email = `ok-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createConfirmedTrainer(email, password);

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(page).toHaveURL(/\/months/);
  });

  test("recovery request and reset password flow", async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-201: mobile recovery specs");
    const email = `recover-${Date.now()}@example.com`;
    const oldPassword = "haslo1234";
    const newPassword = "nowehaslo9";
    await createConfirmedTrainer(email, oldPassword);

    await page.goto("/forgot-password");
    await page.locator('input[name="email"]').fill("brak@example.com");
    await page.getByRole("button", { name: "Wyślij link" }).click();
    await expect(page.getByRole("status")).toHaveText(
      "Jeśli konto istnieje, wysłaliśmy link do ustawienia hasła.",
    );

    await page.locator('input[name="email"]').fill(email);
    await page.getByRole("button", { name: "Wyślij link" }).click();
    await expect(page.getByRole("status")).toHaveText(
      "Jeśli konto istnieje, wysłaliśmy link do ustawienia hasła.",
    );

    const recoveryUrl = await latestRecoveryLink(email);
    await page.goto(recoveryUrl);
    await expect(page).toHaveURL(/\/reset-password$/);

    await page.locator('input[name="password"]').fill("haslo12");
    await page.locator('input[name="passwordConfirm"]').fill("haslo12");
    await page.getByRole("button", { name: "Zapisz hasło" }).click();
    await expect(page.getByText("Hasło musi mieć co najmniej 8 znaków.")).toBeVisible();

    await page.locator('input[name="password"]').fill(newPassword);
    await page.locator('input[name="passwordConfirm"]').fill("rozne9999");
    await page.getByRole("button", { name: "Zapisz hasło" }).click();
    await expect(page.getByText("Hasła są różne.")).toBeVisible();

    await page.context().clearCookies();
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(oldPassword);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(page).toHaveURL(/\/months/);

    await page.context().clearCookies();
    await page.goto("/forgot-password");
    await page.locator('input[name="email"]').fill(email);
    const mailsBeforeSecond = await recoveryMailCount(email);
    await page.getByRole("button", { name: "Wyślij link" }).click();
    const secondRecoveryUrl = await latestRecoveryLink(email, mailsBeforeSecond + 1);
    await page.goto(secondRecoveryUrl);
    await expect(page).toHaveURL(/\/reset-password/);
    await expect(page.getByRole("button", { name: "Zapisz hasło" })).toBeVisible();
    await page.locator('input[name="password"]').fill(newPassword);
    await page.locator('input[name="passwordConfirm"]').fill(newPassword);
    await page.getByRole("button", { name: "Zapisz hasło" }).click();
    await expect(page).toHaveURL(/\/months/);

    await page.context().clearCookies();
    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(oldPassword);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(loginFormAlert(page)).toHaveText(CREDENTIALS_ERROR);

    await page.locator('input[name="password"]').fill(newPassword);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(page).toHaveURL(/\/months/);
    await expectNoLastUsedRoleCookie(page);
  });

  test("signed-in trainer can open reset-password without role-home bounce", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-201: recovery bounce");
    const email = `bounce-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createConfirmedTrainer(email, password);

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(page).toHaveURL(/\/months/);

    await page.goto("/reset-password");
    await expect(page).toHaveURL(/\/reset-password$/);
    await expect(page.getByRole("button", { name: "Zapisz hasło" })).toBeVisible();
  });

  test("signed-out visit to /admin redirects to login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);
  });

  test("expired recovery opens dead-link screen", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-201: mobile recovery specs");
    await page.goto("/reset-password?reason=otp_expired");
    await expect(page.getByRole("alert").first()).toContainText("Ten link nie działa");
    await page.getByRole("link", { name: "Wyślij nowy link" }).click();
    await expect(page).toHaveURL(/\/forgot-password/);
  });

  test("dual-role switcher on desktop", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "admin-desktop", "SEL-201: desktop switcher specs");
    const email = `dual-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createDualRoleUser(email, password);

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(page).toHaveURL(/\/months/);
    await expect(page.getByRole("navigation", { name: "Przełącznik ról" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Mój raport" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const authCookieBeforeSwitch = supabaseAuthCookieValue(await page.context().cookies());
    expect(authCookieBeforeSwitch).toBeTruthy();

    await page.getByRole("link", { name: "Administracja" }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole("link", { name: "Administracja" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(supabaseAuthCookieValue(await page.context().cookies())).toBe(authCookieBeforeSwitch);
    await expectNoLastUsedRoleCookie(page);

    const railNav = page.locator("aside").getByRole("navigation", { name: "Przełącznik ról" });
    await expect(railNav).toBeVisible();

    await page.getByRole("link", { name: "Mój raport" }).click();
    await expect(page).toHaveURL(/\/months/);
    await expect(page.getByRole("link", { name: "Mój raport" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expectNoLastUsedRoleCookie(page);
  });

  test("dual-role switcher in header below 640px", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-201: mobile switcher specs");
    const email = `dual-m-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createDualRoleUser(email, password);

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(page).toHaveURL(/\/months/);

    await expect(
      page.locator("header").getByRole("navigation", { name: "Przełącznik ról" }),
    ).toBeVisible();
    await expect(
      page.locator("aside").getByRole("navigation", { name: "Przełącznik ról" }),
    ).toHaveCount(0);
    await expectNoLastUsedRoleCookie(page);
  });

  test("collapsed admin rail shows switcher in the header", async ({ page }, testInfo) => {
    test.skip(true, "E07.1c: admin sidebar collapse removed; rail is fixed at lg+");
    test.skip(testInfo.project.name !== "admin-desktop", "SEL-201: collapsed rail");
    const email = `dual-col-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createDualRoleUser(email, password);

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await page.getByRole("link", { name: "Administracja" }).click();
    await expect(page).toHaveURL(/\/admin/);

    await page.getByRole("button", { name: "Zwiń panel boczny" }).click();
    await expect(
      page.locator("header").getByRole("navigation", { name: "Przełącznik ról" }),
    ).toBeVisible();
    await expect(
      page.locator("aside").getByRole("navigation", { name: "Przełącznik ról" }),
    ).toHaveCount(0);
  });

  test("single-role trainer hides switcher below 640px", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-201: mobile switcher specs");
    const email = `single-${Date.now()}@example.com`;
    const password = "haslo1234";
    await createConfirmedTrainer(email, password);

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await expect(page).toHaveURL(/\/months/);
    await expect(page.getByRole("navigation", { name: "Przełącznik ról" })).toHaveCount(0);
    await expectNoLastUsedRoleCookie(page);
  });
});