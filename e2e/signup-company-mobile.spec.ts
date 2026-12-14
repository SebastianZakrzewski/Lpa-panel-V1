import { expect, test } from "@playwright/test";

function resolveInbucketUrl(): string {
  const fallback = "http://127.0.0.1:54324";
  const raw = process.env.INBUCKET_URL ?? fallback;
  return raw.trim().replace(/^["']|["']$/g, "") || fallback;
}

const INBUCKET_URL = resolveInbucketUrl();

async function latestConfirmationLink(email: string): Promise<string> {
  const mailbox = encodeURIComponent(email);
  let res: Response | undefined;
  for (let i = 0; i < 20; i += 1) {
    res = await fetch(`${INBUCKET_URL}/api/v1/mailbox/${mailbox}`);
    if (res.ok) {
      const messages = (await res.json()) as Array<{ id: string }>;
      if (messages.length > 0) {
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  if (!res?.ok) {
    throw new Error("Inbucket mailbox fetch failed");
  }
  const messages = (await res.json()) as Array<{ id: string }>;
  expect(messages.length).toBeGreaterThan(0);
  const latest = messages[0]!;
  const msgRes = await fetch(`${INBUCKET_URL}/api/v1/message/${latest.id}`);
  const msg = (await msgRes.json()) as { body: { html: string } };
  const match = msg.body.html.match(/href="([^"]*auth\/confirm[^"]*)"/);
  expect(match).toBeTruthy();
  return match![1]!.replace(/&amp;/g, "&");
}

test.describe("signup and company profile", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-200: mobile signup specs");
  });

  test("mobile journey from signup to partial company save", async ({ page }) => {
    const email = `osoba-${Date.now()}@example.com`;
    const password = "haslo1234";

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
    await expect(page.getByText(email)).toBeVisible();

    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await expect(page).toHaveURL(/\/company/);

    await page.locator('input[name="companyName"]').fill("Example sp. z o.o.");
    await page.getByRole("button", { name: "Zapisz" }).click();
    await expect(page).toHaveURL(/\/months/);
  });

  test("signup tab order is email, password, submit when Turnstile is off", async ({ page }) => {
    await page.goto("/signup");
    await page.locator('input[name="email"]').focus();
    await page.keyboard.press("Tab");
    await expect(page.locator('input[name="password"]')).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Załóż konto" })).toBeFocused();
  });
});