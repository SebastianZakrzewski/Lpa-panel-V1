import path from "node:path";

import { expect, type Page } from "@playwright/test";

/** Opens SCR-21 on a draft month (adds a workshop if the month has none). */
export async function openSubmitDialogOnMonth(page: Page, monthYm: string): Promise<void> {
  await page.goto(`/months?month=${monthYm}`);

  const workshopHeading = page.getByRole("heading", { name: "Warsztat 1", exact: true });
  if (!(await workshopHeading.isVisible().catch(() => false))) {
    await page.getByRole("button", { name: "Dodaj warsztat" }).click();
    await expect(page.getByTestId("workshop-v2-form")).toBeVisible();

    await page.getByLabel("Model").selectOption("own_unpaid");
    await page.getByLabel("Źródło finansowania").selectOption("school");
    await page.getByLabel("Data od").fill(`${monthYm}-10`);
    await page.getByLabel("Data do").fill(`${monthYm}-10`);
    await page.getByLabel("Liczba grup").fill("1");
    await page.getByLabel(/Liczba godzin/).fill("2");
    await page.getByLabel("Klasy").fill("3a");
    await page.getByLabel("Wiek od").fill("8");
    await page.getByLabel("Wiek do").fill("10");
    await page.getByLabel(/liczbę dzieci/).fill("12");
    await page.getByLabel(/Opis zajęć/).fill("Opis testowy zajęć bez danych osobowych.");

    const fixturePdf = path.join(process.cwd(), "tests/fixtures/minimal.pdf");
    await page.locator('input[type="file"]').setInputFiles(fixturePdf);
    await page.getByRole("button", { name: "Wybierz plik" }).click();
    await page.getByRole("button", { name: "Zapisz szkic" }).click();
    await expect(workshopHeading).toBeVisible({ timeout: 60_000 });
  }

  const submitOpen = page.getByRole("button", { name: "Złóż raport" });
  await expect(submitOpen).toBeEnabled({ timeout: 60_000 });
  await submitOpen.click();
  await expect(page.getByRole("dialog")).toBeVisible();
}