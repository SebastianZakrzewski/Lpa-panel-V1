import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
import { seedTrainerWithNoOpenMonths } from "./helpers/e08-12-screenshot-setup";

async function expectVisibleFocusOutline(page: import("@playwright/test").Page) {
  const outline = await page.evaluate(() => {
    const element = document.activeElement;
    if (!element || element === document.body) {
      return null;
    }
    const style = window.getComputedStyle(element);
    return {
      width: style.outlineWidth,
      style: style.outlineStyle,
    };
  });
  expect(outline).not.toBeNull();
  expect(outline?.style).not.toBe("none");
  expect(outline?.width).not.toBe("0px");
}

test.describe("E08-12 design application", () => {
  test("disabled + Dodaj warsztat pill matches SCR-22 Dalej (E08-12-REQ-02)", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-12-REQ-01: requires service role for local Supabase");

    const trainer = await seedTrainerWithNoOpenMonths();
    try {
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      await page.goto("/months?year=2026");
      const pill = page.getByTestId("add-workshop-disabled-pill");
      await expect(pill).toBeVisible();

      const metrics = await pill.evaluate((node) => {
        const style = window.getComputedStyle(node);
        return {
          borderRadius: style.borderRadius,
          minHeight: style.minHeight,
          opacity: style.opacity,
        };
      });
      expect(parseFloat(metrics.borderRadius)).toBeGreaterThanOrEqual(9999);
      expect(parseFloat(metrics.minHeight)).toBeGreaterThanOrEqual(44);
      expect(parseFloat(metrics.opacity)).toBeCloseTo(0.4, 1);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("facility workshops disabled add uses the same pill (E08-12-REQ-02)", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-12-REQ-01: requires service role for local Supabase");

    const trainer = await seedTrainerWithNoOpenMonths();
    const facilityId = await createFacilityFixture(trainer, {
      name: "Placówka e08-12 wyłączona",
    });
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      await page.goto(`/facilities/${facilityId}`);
      const pill = page.getByTestId("add-workshop-disabled-pill");
      await expect(pill).toBeVisible();
      const opacity = await pill.evaluate((node) => window.getComputedStyle(node).opacity);
      expect(parseFloat(opacity)).toBeCloseTo(0.4, 1);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [facilityId] });
    }
  });

  test("keyboard focus stays visible on hub and month picker (E08-12-REQ-04)", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-12-REQ-01: requires service role for local Supabase");

    const trainer = await seedTrainerWithNoOpenMonths();
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      await page.goto("/months?year=2026");
      await page.getByRole("tab", { name: "Lista warsztatów" }).focus();
      await expectVisibleFocusOutline(page);

      await page.goto("/pulpit");
      await page.getByLabel("Rok").focus();
      await expectVisibleFocusOutline(page);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });
});