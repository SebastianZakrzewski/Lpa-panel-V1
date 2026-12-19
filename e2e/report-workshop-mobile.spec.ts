import { expect, test } from "@playwright/test";
import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
import {
  completeSubmitDeclaration,
  fillOwnUnpaidWorkshopV2Draft,
  saveWorkshopDraftFromComposer,
  uploadMinimalWorkshopPdf,
} from "./helpers/submit-declaration";
import { workshopListOn, workshopRowOpenButton } from "./helpers/trainer-hub-list-locators";

test.describe("E03 month report mobile journey", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "mobile SCR-07 journey");
  });

  test("draft twice, upload, gaps, submit, read-only", async ({ page }) => {
    const trainer = await createTrainerFixture();
    const facilityName = `Placówka E03 ${crypto.randomUUID().slice(0, 8)}`;
    const facilityId = await createFacilityFixture(trainer, { name: facilityName });

    let failure: unknown;
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      const month = "2026-07";
      await page.goto(`/months?month=${month}`);

      await page.getByRole("button", { name: "Dodaj warsztat" }).click();
      await fillOwnUnpaidWorkshopV2Draft(page, {
        facilityLabel: facilityName,
        dateFrom: "2026-07-15",
      });
      await saveWorkshopDraftFromComposer(page);

      const workshopList = workshopListOn(page);
      await expect(workshopList.getByRole("listitem")).toHaveCount(1);
      await workshopRowOpenButton(workshopList, 1).click();
      await page.getByRole("button", { name: "Edytuj" }).click();
      await saveWorkshopDraftFromComposer(page);

      const blocked = page.getByRole("alert", { name: "Złożenie jest zablokowane" });
      await expect(blocked.getByText(/plik/i)).toBeVisible();

      await workshopRowOpenButton(workshopList, 1).click();
      await page.getByRole("button", { name: "Edytuj" }).click();
      await uploadMinimalWorkshopPdf(page);
      await saveWorkshopDraftFromComposer(page);
      await expect(blocked.getByText("plik")).toBeHidden({ timeout: 60_000 });

      const submit = page.getByRole("button", { name: "Złóż raport" });
      await expect(submit).toBeEnabled({ timeout: 30_000 });
      await submit.click();
      await completeSubmitDeclaration(page);

      await expect(
        page.getByText("Raport złożony. Poprawki przyjmuje Fundacja poza panelem."),
      ).toBeVisible();
      await expect(page.getByTestId("workshop-v2-form")).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Złóż raport" })).toHaveCount(0);
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({
          userIds: [trainer.userId],
          facilityIds: [facilityId],
        });
      } catch (cleanupErr) {
        console.error("E03 mobile cleanup failed:", cleanupErr);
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