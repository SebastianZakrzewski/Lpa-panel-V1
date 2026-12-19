import { expect, type Locator, type Page } from "@playwright/test";
import path from "node:path";

import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { parseMonthStart } from "@/lib/dates/warsaw";

const TRUTH_LABEL = "Oświadczam, że dane w tym raporcie są zgodne z prawdą.";

const POLISH_MONTH_INDEX: Record<string, number> = {
  styczeń: 1,
  stycznia: 1,
  luty: 2,
  lutego: 2,
  marzec: 3,
  marca: 3,
  kwiecień: 4,
  kwietnia: 4,
  maj: 5,
  maja: 5,
  czerwiec: 6,
  czerwca: 6,
  lipiec: 7,
  lipca: 7,
  sierpień: 8,
  sierpnia: 8,
  wrzesień: 9,
  września: 9,
  październik: 10,
  października: 10,
  listopad: 11,
  listopada: 11,
  grudzień: 12,
  grudnia: 12,
};

function parseCalendarMonthHeading(text: string): { year: number; month: number } | null {
  const trimmed = text.trim();
  const match = /^(\p{L}+)\s+(\d{4})$/u.exec(trimmed);
  if (!match) {
    return null;
  }
  const month = POLISH_MONTH_INDEX[match[1]!.toLocaleLowerCase("pl-PL")];
  const year = Number.parseInt(match[2]!, 10);
  if (!month || Number.isNaN(year)) {
    return null;
  }
  return { year, month };
}

function monthKey(year: number, month: number): number {
  return year * 12 + month;
}

/** Matches TrainerHubDropdown / TrainerHubDateField trigger buttons (label + visible value). */
export function trainerHubFieldButtonName(label: string): RegExp {
  return new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\b|:|\\s)`);
}

export function polishDateLabelFromIso(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    throw new Error(`expected YYYY-MM-DD, got ${isoDate}`);
  }
  return new Date(
    Number.parseInt(match[1]!, 10),
    Number.parseInt(match[2]!, 10) - 1,
    Number.parseInt(match[3]!, 10),
  ).toLocaleDateString("pl-PL");
}

async function navigateTrainerHubCalendarToMonth(
  dialog: Locator,
  targetMonthIso: string,
): Promise<void> {
  const target = parseMonthStart(targetMonthIso);
  const targetKey = monthKey(target.year, target.month);
  const heading = dialog.locator("p.capitalize");
  const expectedTitle = formatPolishMonthTitle(targetMonthIso);
  const titlePattern = new RegExp(
    `^${expectedTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
    "i",
  );

  for (let step = 0; step < 24; step += 1) {
    const visible = parseCalendarMonthHeading((await heading.textContent()) ?? "");
    if (visible && monthKey(visible.year, visible.month) === targetKey) {
      await expect(heading).toHaveText(titlePattern);
      return;
    }
    if (!visible) {
      throw new Error("calendar month heading is not parseable");
    }
    const visibleKey = monthKey(visible.year, visible.month);
    if (visibleKey > targetKey) {
      await dialog.getByRole("button", { name: "Poprzedni miesiąc" }).click();
    } else {
      await dialog.getByRole("button", { name: "Następny miesiąc" }).click();
    }
  }
  await expect(heading).toHaveText(titlePattern);
}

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
  await scope.getByRole("button", { name: trainerHubFieldButtonName(fieldLabel) }).click();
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

  await scope.getByRole("button", { name: trainerHubFieldButtonName(label) }).click();
  const dialog = page.getByRole("dialog", { name: label });
  await navigateTrainerHubCalendarToMonth(dialog, monthIso);
  await dialog.getByRole("button", { name: String(day), exact: true }).click();
}

export async function saveWorkshopDraftFromComposer(page: Page) {
  const form = page.getByTestId("workshop-v2-form");
  await expect(form).toBeVisible();
  const saveButton = form.getByRole("button", { name: "Zapisz" });
  await expect(saveButton).toBeEnabled();
  await saveButton.click();
  await expect(form).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Warsztaty w miesiącu" })).toBeVisible();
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
  const form = page.getByTestId("workshop-v2-form");
  await expect(form).toBeVisible();
  const fixturePdf = path.join(process.cwd(), "tests/fixtures/minimal.pdf");
  await form.locator('input[type="file"]').setInputFiles(fixturePdf);
  await expect(form.getByText(/Plik załączony/)).toBeVisible({ timeout: 60_000 });
}