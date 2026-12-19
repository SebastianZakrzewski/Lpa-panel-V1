import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

export function resolveMailpitUrl(): string {
  const fallback = "http://127.0.0.1:54324";
  const raw =
    process.env.MAILPIT_URL ?? process.env.INBUCKET_URL ?? fallback;
  return raw.trim().replace(/^["']|["']$/g, "") || fallback;
}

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

export async function latestConfirmationLink(email: string): Promise<string> {
  const query = encodeURIComponent(`to:${email}`);
  const MAILPIT_URL = resolveMailpitUrl();
  for (let i = 0; i < 40; i += 1) {
    const searchRes = await fetch(`${MAILPIT_URL}/api/v1/search?query=${query}`);
    if (searchRes.ok) {
      const search = (await searchRes.json()) as MailpitSearchResponse;
      if (search.messages_count > 0 && search.messages[0]?.ID) {
        const msgRes = await fetch(
          `${MAILPIT_URL}/api/v1/message/${search.messages[0].ID}`,
        );
        expect(msgRes.ok).toBeTruthy();
        const msg = (await msgRes.json()) as MailpitMessage;
        return extractConfirmationHref(msg.HTML ?? msg.Text ?? "");
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Mailpit confirmation mail not received");
}

export async function submitSignup(page: Page, email: string, password: string) {
  await page.goto("/signup");
  const form = page.locator("main#main-content form").first();
  await expect(form).toBeVisible({ timeout: 30_000 });
  await form.locator('input[name="email"]').fill(email);
  await form.locator('input[name="password"]').fill(password);
  await form.locator('input[name="passwordConfirm"]').fill(password);
  const signupPost = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" && response.url().includes("/signup"),
  );
  await form.getByRole("button", { name: "Załóż konto" }).click();
  await signupPost;
  await expect(page.getByRole("heading", { name: "Sprawdź skrzynkę" })).toBeVisible({
    timeout: 30_000,
  });
}