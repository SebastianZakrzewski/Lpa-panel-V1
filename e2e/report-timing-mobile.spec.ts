import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  setTrainerReportingMonthOnly,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

test.describe("E04 obligation window and timing chips", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-206: mobile timing journey");
  });

  test("2026 registration shows backlog timing, 2027 hides 2026, null shows empty list", async ({
    page,
  }) => {
    const trainer2026 = await createTrainerFixture();
    setTrainerReportingMonthOnly(trainer2026.userId, "2026-04-01");

    const trainer2027 = await createTrainerFixture();
    setTrainerReportingMonthOnly(trainer2027.userId, "2027-03-01");

    const trainerNull = await createTrainerFixture();
    setTrainerReportingMonthOnly(trainerNull.userId, null);

    const failures: unknown[] = [];
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer2026.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/months/);

      const list = page.getByRole("list");
      await expect(list.getByRole("link", { name: "03.2026" })).toBeVisible();
      const marchRow = list.getByRole("listitem").filter({ hasText: "03.2026" });
      await expect(marchRow.getByText("Zaległy")).toBeVisible();
      await expect(marchRow.getByText("Brak")).toBeVisible();
      await expect(marchRow.getByText("Zerowy")).toHaveCount(0);
      await expect(marchRow.getByText("Z warsztatami")).toHaveCount(0);

      await list.getByRole("link", { name: "01.2026" }).click();
      const reportTiming = page.getByLabel("Miejsce na chip terminu");
      await expect(reportTiming.getByText("Zaległy")).toBeVisible();
      await expect(page.getByText("Zwykły")).toHaveCount(0);

      await page.goto("/months");
      const aprilRow = list.getByRole("listitem").filter({ hasText: "04.2026" });
      await expect(aprilRow.getByText("Zaległy")).toHaveCount(0);

      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer2027.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/months/);
      await expect(page.getByRole("link", { name: /2026/ })).toHaveCount(0);

      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainerNull.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/months/);
      await expect(page.getByText("Brak miesięcy obowiązku.")).toBeVisible();
    } catch (err) {
      failures.push(err);
    } finally {
      for (const trainer of [trainer2026, trainer2027, trainerNull]) {
        try {
          await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
        } catch (cleanupErr) {
          console.error("E04 timing cleanup failed:", cleanupErr);
          if (failures.length === 0) {
            failures.push(cleanupErr);
          }
        }
      }
    }
    if (failures.length > 0) {
      throw failures[0];
    }
  });
});