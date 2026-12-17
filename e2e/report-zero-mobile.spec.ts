import { expect, test } from "@playwright/test";
import path from "node:path";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
import { openAddWorkshopForm } from "./helpers/choose-hub-dropdown";
import {
  completeSubmitDeclaration,
  fillOwnUnpaidWorkshopV2Draft,
  uploadMinimalWorkshopPdf,
} from "./helpers/submit-declaration";

test.describe("E03 zero month report mobile journey", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-205: mobile zero-report journey");
  });

  test("empty month, zero choice, submit, workshop hides and returns zero action", async ({
    page,
  }) => {
    const trainer = await createTrainerFixture();
    const facilityName = `Placówka E03Z ${crypto.randomUUID().slice(0, 8)}`;
    const facilityId = await createFacilityFixture(trainer, { name: facilityName });

    let failure: unknown;
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      const month = "2026-08";
      await page.goto(`/months?month=${month}`);
      await page.waitForURL(/\/reports\?month=/);

      await expect(
        page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }),
      ).toBeVisible();
      await page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }).click();
      await expect(page.getByText("Zerowy")).toBeVisible();
      const timingChipSlot = page.getByLabel("Miejsce na chip terminu");
      await expect(timingChipSlot.getByText(/W terminie|Spóźniony|Zaległy/)).toBeVisible();
      await expect(timingChipSlot).not.toContainText(/Zwykły/i);
      await openAddWorkshopForm(page);
      await expect(page.getByRole("button", { name: "Zapisz szkic" })).toBeVisible();
      await expect(page.getByText("Zerowy")).toBeHidden();
      // REQ-129: zero CTA hides when a workshop remains in the list (asserted after Zapisz szkic on 2026-09).
      await page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }).click();
      await expect(page.getByText("Zerowy")).toBeVisible();
      await expect(page.getByRole("button", { name: "Zapisz szkic" })).toHaveCount(0);

      const submit = page.getByRole("button", { name: "Złóż raport" });
      await expect(submit).toBeEnabled();
      await submit.click();
      await completeSubmitDeclaration(page);
      await expect(
        page.getByText("Raport złożony. Poprawki przyjmuje Fundacja poza panelem."),
      ).toBeVisible();
      await expect(page.getByRole("button", { name: "Złóż raport" })).toHaveCount(0);

      await page.goto(`/months?month=${month}`);
      await expect(
        page.getByText("Raport złożony. Poprawki przyjmuje Fundacja poza panelem."),
      ).toBeVisible();

      const monthWorkshop = "2026-09";
      await page.goto(`/months?month=${monthWorkshop}`);
      await page.waitForURL(/\/reports\?month=/);
      await openAddWorkshopForm(page);
      await expect(page.getByRole("button", { name: "Zapisz szkic" })).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }),
      ).toBeVisible();

      await fillOwnUnpaidWorkshopV2Draft(page, {
        facilityLabel: facilityName,
        dateFrom: "2026-09-10",
      });
      await uploadMinimalWorkshopPdf(page);
      await page.getByRole("button", { name: "Zapisz szkic" }).click();
      const workshopList = page.getByRole("list", { name: "Warsztaty w miesiącu" });
      await expect(workshopList.getByRole("listitem")).toHaveCount(1);
      await expect(
        page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }),
      ).toBeHidden();

      const fixturePdf = path.join(process.cwd(), "tests/fixtures/minimal.pdf");
      await page.locator('input[type="file"]').setInputFiles(fixturePdf);
      await page.getByRole("button", { name: "Wybierz plik" }).click();

      await page.getByRole("button", { name: "Usuń warsztat" }).click();
      await expect(workshopList.getByRole("listitem")).toHaveCount(0);
      await expect(
        page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }),
      ).toBeVisible();
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({
          userIds: [trainer.userId],
          facilityIds: [facilityId],
        });
      } catch (cleanupErr) {
        console.error("E03 zero mobile cleanup failed:", cleanupErr);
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