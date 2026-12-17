import { expect, test } from "@playwright/test";

function resolveMailpitUrl(): string {
  const fallback = "http://127.0.0.1:54324";
  const raw =
    process.env.MAILPIT_URL ?? process.env.INBUCKET_URL ?? fallback;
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

function extractConfirmationHref(html: string): string {
  const match = html.match(
    /href="([^"]*(?:auth\/confirm|auth%2Fconfirm)[^"]*)"/i,
  );
  expect(match).toBeTruthy();
  return match![1]!.replace(/&amp;/g, "&");
}

async function openTrainerMobileMenu(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Menu", exact: true }).click();
}

function trainerMobileShellNav(page: import("@playwright/test").Page) {
  return page.getByRole("dialog", { name: "Menu", exact: true });
}

const SETTLEMENT_GROUP_LABEL = "Forma rozliczenia";
const SETTLEMENT_INVOICE_LABEL =
  "Prowadzę działalność gospodarczą i rozliczam się na podstawie faktury";

async function selectInvoiceSettlement(page: import("@playwright/test").Page) {
  const settlementGroup = page.getByRole("radiogroup", {
    name: SETTLEMENT_GROUP_LABEL,
    exact: true,
  });
  await settlementGroup.getByText(SETTLEMENT_INVOICE_LABEL, { exact: true }).click();
  await expect(
    page.getByRole("radio", { name: SETTLEMENT_INVOICE_LABEL, exact: true }),
  ).toBeChecked();
}

async function fillTrainerProfileBasics(page: import("@playwright/test").Page) {
  await page.locator('input[name="firstName"]').fill("Anna");
  await page.locator('input[name="lastName"]').fill("Nowak");
  await selectInvoiceSettlement(page);
}

async function latestConfirmationLink(email: string): Promise<string> {
  const query = encodeURIComponent(`to:${email}`);
  for (let i = 0; i < 40; i += 1) {
    const searchRes = await fetch(`${MAILPIT_URL}/api/v1/search?query=${query}`);
    if (searchRes.ok) {
      const search = (await searchRes.json()) as MailpitSearchResponse;
      if (search.messages_count > 0 && search.messages[0]?.ID) {
        const msgRes = await fetch(`${MAILPIT_URL}/api/v1/message/${search.messages[0].ID}`);
        expect(msgRes.ok).toBeTruthy();
        const msg = (await msgRes.json()) as MailpitMessage;
        return extractConfirmationHref(msg.HTML ?? msg.Text ?? "");
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Mailpit confirmation mail not received");
}

async function submitSignup(page: import("@playwright/test").Page, email: string, password: string) {
  await page.goto("/signup");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('input[name="passwordConfirm"]').fill(password);
  const signupPost = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" && response.url().includes("/signup"),
  );
  await page.getByRole("button", { name: "Załóż konto" }).click();
  await signupPost;
  await expect(page.getByRole("heading", { name: "Sprawdź skrzynkę" })).toBeVisible({
    timeout: 30_000,
  });
}

test.describe("signup and company profile", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-200: mobile signup specs");
  });

  test("mobile journey from signup to partial company save", async ({ page }) => {
    const email = `osoba-${Date.now()}@example.com`;
    const password = "haslo1234";

    await submitSignup(page, email, password);
    await expect(page.getByText(email)).toBeVisible();
    await expect(page.getByText("Link działa przez 1 godzinę.")).toBeVisible();

    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await expect(page).toHaveURL(/\/company/);

    await fillTrainerProfileBasics(page);
    await page.locator('input[name="companyName"]').fill("Example sp. z o.o.");
    await page.locator('input[name="companyTaxId"]').fill("1234567890");
    await page.locator('input[name="companyAddress"]').fill("ul. Testowa 1");
    const saveProfile = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" && response.url().includes("/company"),
    );
    await page.getByRole("button", { name: "Zapisz" }).click();
    await saveProfile;
    await expect(page).toHaveURL(/\/months/, { timeout: 30_000 });

    await page.goto("/company");
    await expect(page.locator('input[name="companyName"]')).toHaveValue("Example sp. z o.o.");
  });

  test("known address still shows check-mail after a second signup", async ({ page }) => {
    test.setTimeout(60_000);
    const email = `osoba-${Date.now()}@example.com`;
    const password = "haslo1234";

    await submitSignup(page, email, password);
    await page.getByRole("button", { name: "Użyj innego adresu" }).click();
    await expect(page.getByRole("heading", { name: "Rejestracja" })).toBeVisible();
    await page.waitForTimeout(2_000);
    await submitSignup(page, email, password);
    await expect(page.getByText(email)).toBeVisible();
    await expect(page.getByText(/zajęt|już istnieje|already/i)).toHaveCount(0);
  });

  test("signup tab order is email, password, confirm, submit when Turnstile is off", async ({
    page,
  }) => {
    await page.goto("/signup");
    await expect(page.getByTestId("turnstile-field")).toBeVisible();
    await page.locator('input[name="email"]').focus();
    await page.keyboard.press("Tab");
    await expect(page.locator('input[name="password"]')).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator('input[name="passwordConfirm"]')).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Załóż konto" })).toBeFocused();
  });

  test("auth confirm otp_expired redirects to login with copy", async ({ page }) => {
    await page.goto("/auth/confirm?error_code=otp_expired");
    await expect(page).toHaveURL(/\/login\?reason=otp_expired/);
    await expect(page.getByText("Ten link nie działa.")).toBeVisible();
  });

  test("check-mail exposes login and recovery links and resend stays on check-mail", async ({
    page,
  }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    await expect(page.getByRole("link", { name: "Zaloguj się" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Nie pamiętam hasła" })).toBeVisible();
    await page.getByRole("button", { name: "Wyślij link ponownie" }).click();
    await expect(page.getByRole("heading", { name: "Sprawdź skrzynkę" })).toBeVisible();
  });

  test("signup form exposes only email and password inputs plus Turnstile", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('input[name="passwordConfirm"]')).toBeVisible();
    await expect(page.getByLabel(/certyfikat/i)).toHaveCount(0);
    await expect(page.getByLabel(/zgoda|consent/i)).toHaveCount(0);
    await expect(page.getByText("Hasło (co najmniej 8 znaków)")).toBeVisible();
  });

  test("single Moje warsztaty control on company profile", async ({ page }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await openTrainerMobileMenu(page);
    await expect(
      trainerMobileShellNav(page).getByRole("link", { name: "Moje warsztaty", exact: true }),
    ).toHaveCount(1);
    await expect(page.getByText("Moje warsztaty (link)")).toHaveCount(0);
  });

  test("blank profile opens months from shell without a dirty warning", async ({ page }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await openTrainerMobileMenu(page);
    await trainerMobileShellNav(page)
      .getByRole("link", { name: "Moje warsztaty", exact: true })
      .click();
    await expect(page).toHaveURL(/\/months/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("shell Moje warsztaty warns when company profile is dirty", async ({ page }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await fillTrainerProfileBasics(page);
    await page.locator('input[name="companyName"]').fill("Zmieniona nazwa");
    await openTrainerMobileMenu(page);
    await trainerMobileShellNav(page)
      .getByRole("link", { name: "Moje warsztaty", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Wyjdź" }).click();
    await expect(page).toHaveURL(/\/months/, { timeout: 15_000 });
  });

  test("dirty company profile Back Wyjdź leaves company and clean Back has no dialog", async ({
    page,
  }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await fillTrainerProfileBasics(page);
    await page.locator('input[name="companyName"]').fill("Zmieniona nazwa");
    await page.waitForFunction(() => window.history.state?.companyLeaveGuard === true);
    await page.goBack();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Wyjdź" }).click();
    await expect(page).not.toHaveURL(/\/company/);
    await page.goBack();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("empty signup fields show validation sentences on screen", async ({ page }) => {
    await page.goto("/signup");
    await page.getByRole("button", { name: "Załóż konto" }).click();
    await expect(page.getByText("Uzupełnij e-mail.")).toBeVisible();
    await expect(page.getByText("Uzupełnij hasło.")).toBeVisible();
  });

  test("short password shows the length sentence on screen", async ({ page }) => {
    await page.goto("/signup");
    await page.locator('input[name="email"]').fill("trainer@example.com");
    await page.locator('input[name="password"]').fill("short");
    await page.locator('input[name="passwordConfirm"]').fill("short");
    await page.getByRole("button", { name: "Załóż konto" }).click();
    await expect(page.getByText("Hasło ma mniej niż 8 znaków.")).toBeVisible();
  });

  test("Użyj innego adresu clears email and password inputs", async ({ page }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    await page.getByRole("button", { name: "Użyj innego adresu" }).click();
    await expect(page.locator('input[name="email"]')).toHaveValue("");
    await expect(page.locator('input[name="password"]')).toHaveValue("");
    await expect(page.locator('input[name="passwordConfirm"]')).toHaveValue("");
  });

  test("dirty company profile warns before browser back", async ({ page }) => {
    const email = `osoba-${Date.now()}@example.com`;
    const password = "haslo1234";
    await submitSignup(page, email, password);
    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await fillTrainerProfileBasics(page);
    await page.locator('input[name="companyName"]').fill("Zmieniona nazwa");
    await page.waitForFunction(() => window.history.state?.companyLeaveGuard === true);
    await page.goBack();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Masz niezapisane zmiany.")).toBeVisible();
    await page.getByRole("button", { name: "Zostań" }).click();
    await expect(page).toHaveURL(/\/company/);
  });

  test("restoring a dirty first name leaves on the first Back without a dialog", async ({
    page,
  }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    const firstNameInput = page.locator('input[name="firstName"]');
    const initialFirstName = await firstNameInput.inputValue();
    await firstNameInput.fill("Tymczasowe imię");
    await firstNameInput.fill(initialFirstName);
    await page.goBack();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).not.toHaveURL(/\/company/);
  });

  test("company profile shows personal fields and invoice company fields only after invoice choice", async ({
    page,
  }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await expect(page.locator('input[name="firstName"]')).toHaveCount(1);
    await expect(page.locator('input[name="lastName"]')).toHaveCount(1);
    await expect(page.locator('input[name="phone"]')).toHaveCount(1);
    await expect(page.locator('input[name="billingEmail"]')).toHaveCount(1);
    await expect(page.locator('input[name="companyName"]')).toHaveCount(0);
    await expect(page.getByRole("radio", { name: SETTLEMENT_INVOICE_LABEL, exact: true })).toHaveCount(
      1,
    );
    await expect(page.getByLabel(/bank/i)).toHaveCount(0);
    await selectInvoiceSettlement(page);
    await expect(page.locator('input[name="companyName"]')).toHaveCount(1);
    await expect(page.locator('input[name="companyTaxId"]')).toHaveCount(1);
    await expect(page.locator('input[name="companyAddress"]')).toHaveCount(1);
  });

  test("shows NIP and digit-sequence validation sentences on the company screen", async ({
    page,
  }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await fillTrainerProfileBasics(page);
    await page.locator('input[name="companyTaxId"]').fill("123456789");
    await page.getByRole("button", { name: "Zapisz" }).click();
    await expect(page.getByText("NIP ma 10 cyfr.")).toBeVisible();
    const digitBody = [`${"4405140135"}`, `${"9"}`].join("");
    await page.locator('input[name="companyName"]').fill(digitBody);
    await expect(page.locator('input[name="companyName"]')).toHaveValue(digitBody);
    await page.getByRole("button", { name: "Zapisz" }).click();
    await expect(page.getByText("To pole nie przyjmuje tego ciągu cyfr.")).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.locator('input[name="companyName"]')).toHaveAttribute("aria-invalid", "true");
  });

  test("save clears an open leave dialog before navigating to months", async ({ page }) => {
    const email = `osoba-${Date.now()}@example.com`;
    await submitSignup(page, email, "haslo1234");
    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await fillTrainerProfileBasics(page);
    await page.locator('input[name="companyName"]').fill("Example sp. z o.o.");
    await page.locator('input[name="companyTaxId"]').fill("1234567890");
    await page.locator('input[name="companyAddress"]').fill("ul. Testowa 1");
    await openTrainerMobileMenu(page);
    await trainerMobileShellNav(page)
      .getByRole("link", { name: "Moje warsztaty", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Zostań" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL(/\/company/);
    const saveProfile = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" && response.url().includes("/company"),
    );
    await page.getByRole("button", { name: "Zapisz" }).click();
    await saveProfile;
    await expect(page).toHaveURL(/\/months/, { timeout: 30_000 });
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("aborted signup POST shows the send-link failure sentence", async ({ page }) => {
    await page.route("**/*", async (route) => {
      const request = route.request();
      if (request.method() === "POST" && request.url().includes("/signup")) {
        await route.abort("failed");
        return;
      }
      await route.continue();
    });
    await page.goto("/signup");
    await page.locator('input[name="email"]').fill("trainer@example.com");
    await page.locator('input[name="password"]').fill("haslo1234");
    await page.locator('input[name="passwordConfirm"]').fill("haslo1234");
    await page.getByRole("button", { name: "Załóż konto" }).click();
    await expect(page.getByText("Nie udało się wysłać linku.")).toBeVisible({
      timeout: 30_000,
    });
  });

  test("dead confirmation link shows otp_expired copy and can resend to check-mail", async ({
    page,
  }) => {
    await page.goto("/login?reason=otp_expired");
    await expect(page.getByText("Ten link nie działa.")).toBeVisible();
    await page.locator('input[name="email"]').fill(`osoba-${Date.now()}@example.com`);
    await page.getByRole("button", { name: "Wyślij nowy link" }).click();
    await expect(page.getByRole("heading", { name: "Sprawdź skrzynkę" })).toBeVisible({
      timeout: 30_000,
    });
  });
});