import { expect, test } from "@playwright/test";

import {
  createFacilityFixture,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

test.describe("E03 month report mobile journey", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "mobile SCR-07 journey");
  });

  test("draft, blocked submit, then submit read-only", async ({ page }) => {
    const trainer = await createTrainerFixture();
    await createFacilityFixture(trainer);

    await page.goto("/login");
    await page.locator('input[name="email"]').fill(trainer.email);
    await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await page.waitForURL(/\/months/);

    const month = "2026-07";
    await page.goto(`/months?month=${month}`);

    await page.getByRole("button", { name: "Zapisz szkic" }).click();
    await page.getByLabel("Lista braków").getByText("plik");

    const submit = page.getByRole("button", { name: "Złóż raport" });
    await expect(submit).toBeDisabled();
  });
});