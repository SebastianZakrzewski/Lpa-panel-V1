import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  setTrainerFirstReportingMonth,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

async function continueAddWorkshopFromFacility(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: /Dodaj warsztat/i }).click();
  const dialog = page.getByRole("dialog");
  if (await dialog.isVisible().catch(() => false)) {
    await page.getByRole("link", { name: "Dalej" }).click();
  }
  await page.waitForURL(/\/months\?month=\d{4}-\d{2}/);
}

test.describe("E08-09 Warsztaty w placówce", () => {
  test("trainer facility detail shows workshops section and add preselects facility (E08-09-REQ-01/03)", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === "admin-desktop",
      "E08-09-REQ-01: trainer facility workshops — trainer-mobile viewport",
    );

    const trainer = await createTrainerFixture();
    setTrainerFirstReportingMonth(trainer.userId, "2026-01-01");
    const facilityId = await createFacilityFixture(trainer, { name: "Placówka e2e warsztaty" });

    try {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      await page.goto(`/facilities/${facilityId}`);
      await expect(
        page.getByRole("heading", { name: "Warsztaty w tej placówce", level: 2 }),
      ).toBeVisible();
      await expect(page.getByText(/warsztat(y|ów)? w 2026/)).toBeVisible();
      await expect(page.getByRole("button", { name: /Dodaj warsztat/i })).toHaveCount(1);

      const seeAll = page.getByRole("link", { name: "Zobacz wszystkie" });
      await expect(seeAll).toBeVisible();
      await seeAll.click();
      await page.waitForURL(
        new RegExp(`/months\\?tab=list&year=\\d{4}&facility=${facilityId}`),
      );

      await page.goto(`/facilities/${facilityId}`);
      await continueAddWorkshopFromFacility(page);
      await expect(page.getByTestId("workshop-v2-form")).toBeVisible();
      await expect(page.getByLabel("Placówka")).toHaveValue(facilityId);
    } finally {
      await cleanupTrainerAndFacilities({
        userIds: [trainer.userId],
        facilityIds: [facilityId],
      });
    }
  });

  test("incomplete facility still shows helper on workshops card (E08-09-REQ-04)", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === "admin-desktop",
      "E08-09-REQ-01: trainer facility workshops — trainer-mobile viewport",
    );

    const trainer = await createTrainerFixture();
    setTrainerFirstReportingMonth(trainer.userId, "2026-01-01");
    const facilityId = await createFacilityFixture(trainer, {
      name: "Placówka niekompletna e2e",
      markSubmitReady: false,
    });

    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      await page.goto(`/facilities/${facilityId}`);
      await expect(page.getByText(/Placówka jest niekompletna/)).toBeVisible();
      await expect(page.getByRole("button", { name: /Dodaj warsztat/i })).toBeEnabled();
    } finally {
      await cleanupTrainerAndFacilities({
        userIds: [trainer.userId],
        facilityIds: [facilityId],
      });
    }
  });
});