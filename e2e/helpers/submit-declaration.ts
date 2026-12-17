import { expect, type Page } from "@playwright/test";
import path from "node:path";

import { chooseHubDropdown } from "./choose-hub-dropdown";

const TRUTH_LABEL = "Oświadczam, że dane w tym raporcie są zgodne z prawdą.";

/** SCR-21: accept truth statement and confirm submit in the open dialog. */
export async function completeSubmitDeclaration(page: Page) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByText(TRUTH_LABEL).click();
  await dialog.getByRole("button", { name: "Prześlij raport" }).click();
}

/** Minimal SCR-07 v2 draft for own unpaid + school funding (upload PDF separately). */
export async function fillOwnUnpaidWorkshopV2Draft(
  page: Page,
  options: {
    facilityLabel?: string;
    dateFrom: string;
    dateTo?: string;
  },
) {
  if (options.facilityLabel) {
    await chooseHubDropdown(page, "Placówka", options.facilityLabel);
  }
  await chooseHubDropdown(page, "Model", /Realizacja własna nieodpłatna/i);
  await chooseHubDropdown(page, "Źródło finansowania", /^Szkoła$/i);
  const dateTo = options.dateTo ?? options.dateFrom;
  await page.getByLabel("Data od").fill(options.dateFrom);
  await page.getByLabel("Data do").fill(dateTo);
  await page.getByLabel("Liczba grup").fill("1");
  await page.getByLabel(/Liczba godzin/).fill("2");
  await page.getByLabel("Klasy").fill("3a");
  await page.getByLabel("Wiek od").fill("8");
  await page.getByLabel("Wiek do").fill("10");
  await page.getByLabel(/liczbę dzieci/).fill("12");
  await page.getByLabel(/Opis zajęć/).fill("Opis testowy zajęć bez danych osobowych.");
}

export async function uploadMinimalWorkshopPdf(page: Page) {
  const fixturePdf = path.join(process.cwd(), "tests/fixtures/minimal.pdf");
  await page.locator('input[type="file"]').setInputFiles(fixturePdf);
  await page.getByRole("button", { name: "Wybierz plik" }).click();
}