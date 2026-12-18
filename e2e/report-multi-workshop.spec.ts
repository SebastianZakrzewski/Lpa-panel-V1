import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
import {
  fillOwnUnpaidWorkshopV2Draft,
  fillTrainerHubDateField,
  polishDateLabelFromIso,
  saveWorkshopDraftFromComposer,
} from "./helpers/submit-declaration";
import { workshopListOn, workshopRowOpenButton } from "./helpers/trainer-hub-list-locators";

const E08_VIEWPORTS = ["trainer-mobile", "admin-desktop"] as const;

test.describe("E08-01 multiple workshops in open month", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(!E08_VIEWPORTS.includes(testInfo.project.name as (typeof E08_VIEWPORTS)[number]), "FR-14: mobile and desktop viewports only");
  });

  test("add second workshop and edit each (E08-01-REQ-01, E08-01-REQ-02)", async ({ page }) => {
    test.setTimeout(60_000);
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
      await page.waitForURL(/\/pulpit/);

      const month = "2026-08";
      await page.goto(`/months?month=${month}`);

      await page.getByTestId("add-workshop-empty-month").click();
      await fillOwnUnpaidWorkshopV2Draft(page, {
        facilityLabel: facilityA,
        dateFrom: "2026-08-05",
      });
      await saveWorkshopDraftFromComposer(page);

      const workshopList = workshopListOn(page);
      await expect(workshopList.getByRole("listitem")).toHaveCount(1);
      await expect(
        workshopList.getByRole("listitem").filter({ hasText: facilityA }),
      ).toBeVisible();

      await expect(page.getByTestId("add-workshop-existing-month")).toBeVisible();
      await page.getByTestId("add-workshop-existing-month").click();
      await expect(page.getByTestId("workshop-composer")).toBeVisible();

      await fillOwnUnpaidWorkshopV2Draft(page, {
        facilityLabel: facilityB,
        dateFrom: "2026-08-20",
      });
      await saveWorkshopDraftFromComposer(page);

      await expect(workshopList.getByRole("listitem")).toHaveCount(2, { timeout: 30_000 });
      await expect(
        workshopList.getByRole("listitem").filter({ hasText: facilityB }),
      ).toBeVisible();

      await workshopRowOpenButton(workshopList, 1).click();
      const detailDialog = page.getByRole("dialog");
      await expect(detailDialog).toBeVisible();
      await detailDialog.getByRole("button", { name: "Edytuj" }).click();
      await expect(page.getByTestId("workshop-composer")).toBeVisible();
      const editForm = page.getByTestId("workshop-v2-form");
      await fillTrainerHubDateField(page, "Data od", "2026-08-10", editForm);
      await fillTrainerHubDateField(page, "Data do", "2026-08-10", editForm);
      await saveWorkshopDraftFromComposer(page);
      await expect(
        workshopList.getByRole("listitem").filter({ hasText: facilityA }),
      ).toContainText(/2026-08-10/, {
        timeout: 30_000,
      });

      await workshopRowOpenButton(workshopList, 2).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.getByRole("dialog").getByRole("button", { name: "Edytuj" }).click();
      await expect(page.getByTestId("workshop-composer")).toBeVisible();
      await expect(
        page.getByTestId("workshop-v2-form").getByRole("button", { name: "Data od", exact: true }),
      ).toHaveText(polishDateLabelFromIso("2026-08-20"));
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