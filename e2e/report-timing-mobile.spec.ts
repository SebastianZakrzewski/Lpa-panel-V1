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
      await page.waitForURL(/\/months/);

      const list = page.getByRole("list", { name: "Obowiązki raportowe" });
      const marchLabel = polishMonthLinkLabel("2026-03");
      await expect(list.getByRole("link", { name: marchLabel })).toBeVisible();
      const marchRow = list.getByRole("listitem").filter({ hasText: marchLabel });
      await expect(marchRow.getByText("Zaległy")).toBeVisible();
      await expect(marchRow.getByText("Brak")).toBeVisible();
      await expect(marchRow.getByText("Zerowy")).toHaveCount(0);
      await expect(marchRow.getByText("Z warsztatami")).toHaveCount(0);

      const janLabel = polishMonthLinkLabel("2026-01");
      await list.getByRole("link", { name: janLabel }).click();
      await page.waitForURL(/\/months\?month=2026-01/);
      await expect(page.getByRole("heading", { name: janLabel })).toBeVisible();
      const reportTiming = page.getByLabel("Miejsce na chip terminu");
      await expect(reportTiming).toHaveCount(1);
      await expect(reportTiming.getByText("Zaległy")).toHaveCount(1);
      await expect(page.getByText("Zwykły")).toHaveCount(0);

      await page.goto("/months");
      const aprilLabel = polishMonthLinkLabel("2026-04");
      const aprilRow = list.getByRole("listitem").filter({ hasText: aprilLabel });
      await expect(aprilRow.getByText("Zaległy")).toHaveCount(0);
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
      await page.waitForURL(/\/months/);
      await expect(page.getByRole("link", { name: /2026/ })).toHaveCount(0);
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