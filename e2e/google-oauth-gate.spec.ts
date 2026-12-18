import { expect, test } from "@playwright/test";

test.describe("google oauth gate (Story 3)", () => {
  test("login shows Google button and OAuth failure reason banners", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "STORY-3: mobile auth gate specs");

    await page.goto("/login");
    await expect(page.getByRole("button", { name: "Kontynuuj z Google" })).toBeVisible();

    await page.goto("/login?reason=oauth_cancelled");
    await expect(page.getByRole("alert")).toHaveText(
      "Logowanie przez Google zostało przerwane.",
    );

    await page.goto("/login?reason=oauth_failed");
    await expect(page.getByRole("alert")).toHaveText(
      "Nie udało się zalogować przez Google. Spróbuj ponownie.",
    );

    await page.goto("/login?reason=no_access");
    await expect(page.getByRole("alert")).toHaveText(
      "To konto nie ma dostępu do panelu. Skontaktuj się z administratorem.",
    );
  });

  test("signup shows Google button and forgot-password does not", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "STORY-3: mobile auth gate specs");

    await page.goto("/signup");
    await expect(
      page.getByRole("button", { name: "Zarejestruj się przez Google" }),
    ).toBeVisible();

    await page.goto("/forgot-password");
    await expect(
      page.getByRole("button", { name: "Kontynuuj z Google" }),
    ).not.toBeVisible();
    await expect(
      page.getByRole("button", { name: "Zarejestruj się przez Google" }),
    ).not.toBeVisible();
  });
});