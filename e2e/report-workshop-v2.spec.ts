import { expect, test } from "@playwright/test";
import path from "node:path";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
import {
  fillTrainerHubDateField,
  saveWorkshopDraftFromComposer,
  selectTrainerHubDropdown,
} from "./helpers/submit-declaration";

test.describe("E08-06 workshop v2 and submit dialog", () => {
  test("SCR-07 labels and SCR-21 truth checkbox", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-desktop", "desktop SCR-07/SCR-21");

    const trainer = await createTrainerFixture();
    const facilityId = await createFacilityFixture(trainer, { name: "Placówka v2 e2e" });

    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      const month = "2026-08";
      await page.goto(`/months?month=${month}`);

      await page.getByRole("button", { name: "Dodaj warsztat" }).click();
      await expect(page.getByTestId("workshop-v2-form")).toBeVisible();
      await expect(page.getByText("Termin i placówka")).toBeVisible();
      await expect(page.getByText("Model i finansowanie")).toBeVisible();
      await expect(page.getByText("Realizacja własna nieodpłatna")).toBeVisible();
      await expect(page.getByText("Realizacja własna odpłatna")).toBeVisible();
      const form = page.getByTestId("workshop-v2-form");
      await expect(form.getByRole("button", { name: /^Data od\b/ })).toBeVisible();
      await expect(page.getByRole("checkbox")).toHaveCount(0);

      await selectTrainerHubDropdown(page, "Model", "Realizacja własna nieodpłatna", form);
      await selectTrainerHubDropdown(page, "Źródło finansowania", "Szkoła", form);
      await fillTrainerHubDateField(page, "Data od", "2026-08-10", form);
      await fillTrainerHubDateField(page, "Data do", "2026-08-10", form);
      await form.getByLabel("Liczba grup").fill("1");
      await form.getByLabel(/Liczba godzin/).fill("2");
      await form.getByLabel("Klasy").fill("3a");
      await form.getByLabel("Wiek od").fill("8");
      await form.getByLabel("Wiek do").fill("10");
      await form.getByLabel(/liczbę dzieci/).fill("12");
      await form.getByLabel(/Opis zajęć/).fill("Opis testowy zajęć bez danych osobowych.");

      const fixturePdf = path.join(process.cwd(), "tests/fixtures/minimal.pdf");
      await form.locator('input[type="file"]').setInputFiles(fixturePdf);
      await expect(form.getByText(/Plik załączony/)).toBeVisible({ timeout: 60_000 });

      await saveWorkshopDraftFromComposer(page);

      await expect(
        page.getByRole("heading", { name: "Warsztat 1", exact: true }),
      ).toBeVisible();

      const submitOpen = page.getByRole("button", { name: "Złóż raport" });
      await expect(submitOpen).toBeEnabled({ timeout: 60_000 });
      await submitOpen.click();

      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(
        page.getByText("Oświadczam, że dane w tym raporcie są zgodne z prawdą."),
      ).toBeVisible();

      const submitDialog = page.getByRole("button", { name: "Prześlij raport" });
      await expect(submitDialog).toBeDisabled();
      await page
        .getByRole("dialog")
        .getByText("Oświadczam, że dane w tym raporcie są zgodne z prawdą.")
        .click();
      await expect(submitDialog).toBeEnabled();
      await submitDialog.click();

      await expect(
        page.getByText("Raport złożony. Poprawki przyjmuje Fundacja poza panelem."),
      ).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({
        userIds: [trainer.userId],
        facilityIds: [facilityId],
      });
    }
  });
});