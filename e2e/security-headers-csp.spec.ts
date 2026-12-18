import { expect, test, type Page } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

const PUBLIC_ROUTES = ["/login", "/reset-password"] as const;

function skipUnlessTrainerMobile(testInfo: import("@playwright/test").TestInfo) {
  test.skip(testInfo.project.name !== "trainer-mobile", "REM-11: trainer-mobile security headers");
}

function isCspViolationMessage(text: string): boolean {
  return /content security policy|securitypolicyviolation|refused to/i.test(text);
}

function attachCspViolationListeners(page: Page): string[] {
  const violations: string[] = [];
  page.on("pageerror", (error) => {
    if (isCspViolationMessage(error.message)) {
      violations.push(error.message);
    }
  });
  page.on("console", (message) => {
    const text = message.text();
    if (isCspViolationMessage(text)) {
      violations.push(text);
    }
  });
  return violations;
}

function assertSecurityResponseHeaders(
  headers: Record<string, string>,
): void {
  expect(headers["x-powered-by"]).toBeUndefined();
  expect(headers["x-frame-options"]?.toLowerCase()).toBe("deny");
  expect(headers["x-content-type-options"]?.toLowerCase()).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["content-security-policy"]).toMatch(/default-src 'self'/);
}

test.describe("REM-11 HTTP security headers and CSP", () => {
  test("public routes expose security headers without CSP console violations", async ({
    page,
    request,
  }, testInfo) => {
    skipUnlessTrainerMobile(testInfo);

    for (const route of PUBLIC_ROUTES) {
      const headResponse = await request.get(route);
      expect(headResponse.ok()).toBeTruthy();
      assertSecurityResponseHeaders(headResponse.headers());

      const violations = attachCspViolationListeners(page);
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      expect(violations, `CSP violations on ${route}`).toEqual([]);
    }
  });

  test("authenticated /pulpit exposes security headers without CSP console violations", async ({
    page,
    request,
  }, testInfo) => {
    skipUnlessTrainerMobile(testInfo);

    const trainer = await createTrainerFixture();
    const violations = attachCspViolationListeners(page);
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      const pulpitResponse = await request.get("/pulpit");
      expect(pulpitResponse.ok()).toBeTruthy();
      assertSecurityResponseHeaders(pulpitResponse.headers());

      await page.goto("/pulpit");
      await page.waitForLoadState("networkidle");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pulpit");
      expect(violations, "CSP violations on /pulpit").toEqual([]);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });
});