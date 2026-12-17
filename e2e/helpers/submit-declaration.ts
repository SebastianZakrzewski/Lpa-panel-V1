import { expect, type Locator, type Page } from "@playwright/test";
import path from "node:path";

import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";

const TRUTH_LABEL = "Oświadczam, że dane w tym raporcie są zgodne z prawdą.";

/** SCR-21: accept truth statement and confirm submit in the open dialog. */
export async function completeSubmitDeclaration(page: Page) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByText(TRUTH_LABEL).click();
  await dialog.getByRole("button", { name: "Prześlij raport" }).click();
}

export async function selectTrainerHubDropdown(
  page: Page,
  fieldLabel: string,
  optionLabel: string | RegExp,
  root?: Locator,
) {
  const scope = root ?? page;
  await scope.getByRole("button", { name: fieldLabel, exact: true }).click();
  const listbox = page.getByRole("listbox", { name: fieldLabel });
  await listbox.getByRole("option", { name: optionLabel }).click();
}

export async function fillTrainerHubDateField(
  page: Page,
  label: string,
  isoDate: string,
  root?: Locator,
) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    throw new Error(`expected YYYY-MM-DD, got ${isoDate}`);
  }
  const monthIso = `${match[1]}-${match[2]}-01`;
  const day = Number.parseInt(match[3]!, 10);
  const scope = root ?? page;
  const targetTitle = formatPolishMonthTitle(monthIso).toLocaleLowerCase("pl-PL");

  await scope.getByRole("button", { name: label, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: label });
  for (let step = 0; step < 24; step += 1) {
    const heading = (await dialog.locator("p.capitalize").textContent())?.toLocaleLowerCase("pl-PL") ?? "";
    if (heading.includes(targetTitle)) {
      break;
    }
    await dialog.getByRole("button", { name: "Następny miesiąc" }).click();
  }
  await dialog.getByRole("button", { name: String(day), exact: true }).click();
}

export async function saveWorkshopDraftFromComposer(page: Page) {
  const form = page.getByTestId("workshop-v2-form");
  await form.getByRole("button", { name: "Zapisz" }).click();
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
  const form = page.getByTestId("workshop-v2-form");
  if (options.facilityLabel) {
    await selectTrainerHubDropdown(page, "Placówka", options.facilityLabel, form);
  }
  await selectTrainerHubDropdown(page, "Model", "Realizacja własna nieodpłatna", form);
  await selectTrainerHubDropdown(page, "Źródło finansowania", "Szkoła", form);
  const dateTo = options.dateTo ?? options.dateFrom;
  await fillTrainerHubDateField(page, "Data od", options.dateFrom, form);
  await fillTrainerHubDateField(page, "Data do", dateTo, form);
  await form.getByLabel("Liczba grup").fill("1");
  await form.getByLabel(/Liczba godzin/).fill("2");
  await form.getByLabel("Klasy").fill("3a");
  await form.getByLabel("Wiek od").fill("8");
  await form.getByLabel("Wiek do").fill("10");
  await form.getByLabel(/liczbę dzieci/).fill("12");
  await form.getByLabel(/Opis zajęć/).fill("Opis testowy zajęć bez danych osobowych.");
}

export async function uploadMinimalWorkshopPdf(page: Page) {
  const fixturePdf = path.join(process.cwd(), "tests/fixtures/minimal.pdf");
  await page.locator('input[type="file"]').setInputFiles(fixturePdf);
  await page.getByRole("button", { name: "Wybierz plik" }).click();
}