import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  setTrainerFirstReportingMonth,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

function facilityWorkshopsRegion(page: import("@playwright/test").Page) {
  return page.getByRole("region", { name: "Warsztaty w tej placówce" });
}

async function continueAddWorkshopFromFacility(page: import("@playwright/test").Page) {
  const section = facilityWorkshopsRegion(page);
  const addLink = section.getByRole("link", { name: /\+ Dodaj warsztat/i });
  await expect(addLink).toBeVisible();
  await addLink.click();
  await page.waitForURL(/\/reports\?month=\d{4}-\d{2}/);
}

test.describe("E08-09 Warsztaty w placówce", () => {
  test("trainer facility detail shows workshops section and add preselects facility (E08-09-REQ-01/03)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "E08-09-REQ-01: trainer facility workshops — trainer-mobile viewport");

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
      const section = facilityWorkshopsRegion(page);
      await expect(section.getByRole("link", { name: /\+ Dodaj warsztat/i })).toBeVisible();

      const seeAll = section.getByRole("link", { name: "Zobacz wszystkie" });
      await expect(seeAll).toBeVisible();
      await seeAll.click();
      await page.waitForURL(
        new RegExp(`/months\\?year=\\d{4}&facility=${facilityId}`),
      );

      await page.goto(`/facilities/${facilityId}`);
      await continueAddWorkshopFromFacility(page);
      await expect(page.getByTestId("workshop-v2-form")).toBeVisible();
      await expect(page.getByRole("button", { name: "Placówka", exact: true })).toContainText(
        "Placówka e2e warsztaty",
      );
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
    test.skip(testInfo.project.name === "admin-desktop", "E08-09-REQ-01: trainer facility workshops — trainer-mobile viewport");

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
      const section = facilityWorkshopsRegion(page);
      await expect(section.getByRole("link", { name: /\+ Dodaj warsztat/i })).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({
        userIds: [trainer.userId],
        facilityIds: [facilityId],
      });
    }
  });
});