import { expect, test } from "@playwright/test";

test.describe("starter shell", () => {
  test("root page responds and renders the Untitled UI shell", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.ok()).toBeTruthy();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Untitled UI");
  });
});