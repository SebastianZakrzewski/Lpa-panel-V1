import { expect, type Page } from "@playwright/test";

import {
  chooseHubDropdown,
  openAddWorkshopForm,
} from "./choose-hub-dropdown";
import { uploadMinimalWorkshopPdf } from "./submit-declaration";

/** Opens SCR-21 on a draft month (adds a workshop if the month has none). */
export async function openSubmitDialogOnMonth(page: Page, monthYm: string): Promise<void> {
  await page.goto(`/months?month=${monthYm}`);
  await page.waitForURL(/\/reports\?month=/);

  const workshopHeading = page.getByRole("heading", { name: "Warsztat 1", exact: true });
  if (!(await workshopHeading.isVisible().catch(() => false))) {
    await openAddWorkshopForm(page);

    await chooseHubDropdown(page, "Model", /Realizacja własna nieodpłatna/i);
    await chooseHubDropdown(page, "Źródło finansowania", /^Szkoła$/i);
    await page.getByLabel("Data od").fill(`${monthYm}-10`);
    await page.getByLabel("Data do").fill(`${monthYm}-10`);
    await page.getByLabel("Liczba grup").fill("1");
    await page.getByLabel(/Liczba godzin/).fill("2");
    await page.getByLabel("Klasy").fill("3a");
    await page.getByLabel("Wiek od").fill("8");
    await page.getByLabel("Wiek do").fill("10");
    await page.getByLabel(/liczbę dzieci/).fill("12");
    await page.getByLabel(/Opis zajęć/).fill("Opis testowy zajęć bez danych osobowych.");

    await uploadMinimalWorkshopPdf(page);
    await page.getByRole("button", { name: "Zapisz szkic" }).click();
    await expect(workshopHeading).toBeVisible({ timeout: 60_000 });
  }

  const submitOpen = page.getByRole("button", { name: "Złóż raport" });
  await expect(submitOpen).toBeEnabled({ timeout: 60_000 });
  await submitOpen.click();
  await expect(page.getByRole("dialog")).toBeVisible();
}