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

    await page.locator('input[name="companyName"]').fill("Example sp. z o.o.");
    await page.getByRole("button", { name: "Zapisz" }).click();
    await expect(page).toHaveURL(/\/months/);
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
  });

  test("signup tab order is email, password, submit when Turnstile is off", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.getByTestId("turnstile-field")).toBeVisible();
    await page.locator('input[name="email"]').focus();
    await page.keyboard.press("Tab");
    await expect(page.locator('input[name="password"]')).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Załóż konto" })).toBeFocused();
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