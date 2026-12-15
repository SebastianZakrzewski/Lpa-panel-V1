import { expect, test } from "@playwright/test";

test.describe("gate", () => {
  test("root redirects to public signup", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.ok()).toBeTruthy();
    await expect(page).toHaveURL(/\/signup/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Rejestracja");
  });
});