import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  setTrainerReportingMonthOnly,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
import { polishMonthLinkLabel } from "./helpers/polish-month-labels";

test.describe("E04 obligation window and timing chips", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-206: mobile timing journey");
  });

  test("2026 backlog chip", async ({ page }) => {
    const trainer = await createTrainerFixture();
    setTrainerReportingMonthOnly(trainer.userId, "2026-04-01");

    let failure: unknown;
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);
      await page.goto("/months?tab=month&year=2026");

      const marchTile = page.getByRole("button", { name: /Marzec/ });
      await expect(marchTile).toBeVisible();
      await expect(marchTile.getByText("Do zaraportowania")).toBeVisible();
      await expect(marchTile.getByText("Zerowy")).toHaveCount(0);
      await expect(marchTile.getByText("Z warsztatami")).toHaveCount(0);

      const janLabel = polishMonthLinkLabel("2026-01");
      await page.goto("/months?month=2026-01");
      await page.waitForURL(/\/months\?month=2026-01/);
      await expect(page.getByRole("heading", { name: janLabel })).toBeVisible();
      const reportTiming = page.getByLabel("Miejsce na chip terminu");
      await expect(reportTiming).toHaveCount(1);
      await expect(reportTiming.getByText("Zaległy")).toHaveCount(1);
      await expect(page.getByText("Zwykły")).toHaveCount(0);

      await page.goto("/months?tab=month&year=2026");
      const aprilTile = page.getByRole("button", { name: /Kwiecień/ });
      await expect(aprilTile.getByText("Zaległy")).toHaveCount(0);
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
      } catch (cleanupErr) {
        console.error("E04 timing 2026 cleanup failed:", cleanupErr);
        if (!failure) {
          throw cleanupErr;
        }
      }
    }
    if (failure) {
      throw failure;
    }
  });

  test("2027 trainer does not see 2026", async ({ page }) => {
    const trainer = await createTrainerFixture();
    setTrainerReportingMonthOnly(trainer.userId, "2027-03-01");

    let failure: unknown;
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);
      await expect(page.getByRole("option", { name: "2026" })).toHaveCount(0);
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
      } catch (cleanupErr) {
        console.error("E04 timing 2027 cleanup failed:", cleanupErr);
        if (!failure) {
          throw cleanupErr;
        }
      }
    }
    if (failure) {
      throw failure;
    }
  });
});