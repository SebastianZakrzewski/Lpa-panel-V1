import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

const E08_VIEWPORTS = ["trainer-mobile", "admin-desktop"] as const;

test.describe("E08-01 multiple workshops in open month", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(!E08_VIEWPORTS.includes(testInfo.project.name as (typeof E08_VIEWPORTS)[number]), "FR-14: mobile and desktop viewports only");
  });

  test("add second workshop and edit each (E08-01-REQ-01, E08-01-REQ-02)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    const facilityA = `Placówka E08 A ${crypto.randomUUID().slice(0, 8)}`;
    const facilityB = `Placówka E08 B ${crypto.randomUUID().slice(0, 8)}`;
    const facilityIdA = await createFacilityFixture(trainer, { name: facilityA });
    const facilityIdB = await createFacilityFixture(trainer, { name: facilityB });

    let failure: unknown;
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/months/);

      const month = "2026-08";
      await page.goto(`/months?month=${month}`);

      await page.getByTestId("add-workshop-empty-month").click();
      await page.getByLabel("Placówka").selectOption({ label: facilityA });
      await page.getByLabel("Data od").fill("2026-08-05");
      await page.getByLabel("Data do").fill("2026-08-05");
      await page.getByRole("button", { name: "Zapisz szkic" }).click();

      const workshopList = page.getByRole("list", { name: "Warsztaty w miesiącu" });
      await expect(workshopList.getByRole("listitem")).toHaveCount(1);
      await expect(
        workshopList.getByRole("listitem").filter({ hasText: facilityA }),
      ).toBeVisible();

      await expect(page.getByTestId("add-workshop-existing-month")).toBeVisible();
      await page.getByTestId("add-workshop-existing-month").click();
      await expect(page.getByTestId("workshop-composer")).toBeVisible();

      await page.getByLabel("Placówka").selectOption({ label: facilityB });
      await page.getByLabel("Data od").fill("2026-08-20");
      await page.getByLabel("Data do").fill("2026-08-20");
      await page.getByRole("button", { name: "Zapisz szkic" }).click();

      await expect(workshopList.getByRole("listitem")).toHaveCount(2, { timeout: 30_000 });
      await expect(
        workshopList.getByRole("listitem").filter({ hasText: facilityB }),
      ).toBeVisible();

      const dateFromInput = page.getByLabel("Data od");

      const firstRow = workshopList.getByRole("listitem").filter({ hasText: facilityA });
      await firstRow.getByRole("button", { name: "Edytuj" }).click();
      await expect(page.getByRole("heading", { name: "Edycja warsztatu" })).toBeVisible();
      await dateFromInput.fill("2026-08-10");
      await page.getByRole("button", { name: "Zapisz szkic" }).click();
      await expect(firstRow.getByText("2026-08-10")).toBeVisible({ timeout: 30_000 });

      const secondRow = workshopList.getByRole("listitem").filter({ hasText: facilityB });
      await secondRow.getByRole("button", { name: "Edytuj" }).click();
      await expect(page.getByRole("heading", { name: "Edycja warsztatu" })).toBeVisible();
      await expect(dateFromInput).toHaveValue("2026-08-10");
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({
          userIds: [trainer.userId],
          facilityIds: [facilityIdA, facilityIdB],
        });
      } catch (cleanupErr) {
        console.error("E08-01 cleanup failed:", cleanupErr);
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