import { expect, test } from "@playwright/test";

const INBUCKET_URL = process.env.INBUCKET_URL ?? "http://127.0.0.1:54324";

async function latestConfirmationLink(email: string): Promise<string> {
  const mailbox = encodeURIComponent(email);
  const res = await fetch(`${INBUCKET_URL}/api/v1/mailbox/${mailbox}`);
  expect(res.ok).toBeTruthy();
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
  test("mobile journey from signup to partial company save", async ({ page }) => {
    const email = `osoba-${Date.now()}@example.com`;
    const password = "haslo1234";

    await page.goto("/signup");
    await page.getByRole("textbox", { name: "E-mail" }).fill(email);
    await page.getByRole("textbox", { name: /Hasło/ }).fill(password);
    await page.getByRole("button", { name: "Załóż konto" }).click();

    await expect(page.getByRole("heading", { name: "Sprawdź skrzynkę" })).toBeVisible({
      timeout: 15_000,
    });
  await expect(page.getByText(email)).toBeVisible();

    const confirmUrl = await latestConfirmationLink(email);
    await page.goto(confirmUrl);
    await expect(page).toHaveURL(/\/company/);

    await page.getByLabel("Nazwa firmy").fill("Example sp. z o.o.");
    await page.getByRole("button", { name: "Zapisz" }).click();
    await expect(page).toHaveURL(/\/months/);
  });

  test("signup tab order is email, password, turnstile, submit", async ({ page }) => {
    await page.goto("/signup");
    await page.getByRole("textbox", { name: "E-mail" }).focus();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("textbox", { name: /Hasło/ })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Załóż konto" })).toBeFocused();
  });
});