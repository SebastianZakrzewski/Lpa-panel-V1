import { expect, test } from "@playwright/test";
import path from "node:path";

import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";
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
import {
  mojeWarsztatyWorkshopListOn,
  workshopListOn,
  workshopRowOpenButton,
} from "./helpers/trainer-hub-list-locators";

const MONTH_YM = "2026-09";

async function loginTrainerPage(page: import("@playwright/test").Page) {
  const trainer = await createTrainerFixture();
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(trainer.email);
  await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/pulpit/);
  return trainer;
}

async function addDraftWorkshopOnMonth(
  page: import("@playwright/test").Page,
  facilityName: string,
) {
  await page.goto(`/months?month=${MONTH_YM}`);
  await page.getByRole("button", { name: "Dodaj warsztat" }).click();
  const form = page.getByTestId("workshop-v2-form");
  await selectTrainerHubDropdown(page, "Placówka", facilityName, form);
  await selectTrainerHubDropdown(page, "Model", "Realizacja własna nieodpłatna", form);
  await selectTrainerHubDropdown(page, "Źródło finansowania", "Szkoła", form);
  await fillTrainerHubDateField(page, "Data od", `${MONTH_YM}-10`, form);
  await fillTrainerHubDateField(page, "Data do", `${MONTH_YM}-10`, form);
  await form.getByLabel("Liczba grup").fill("1");
  await form.getByLabel(/Liczba godzin/).fill("2");
  await form.getByLabel("Klasy").fill("3a");
  await form.getByLabel("Wiek od").fill("8");
  await form.getByLabel("Wiek do").fill("10");
  await form.getByLabel(/liczbę dzieci/).fill("12");
  await form.getByLabel(/Opis zajęć/).fill("Opis testowy zajęć bez danych osobowych.");
  const fixturePdf = path.join(process.cwd(), "tests/fixtures/minimal.pdf");
  await form.locator('input[type="file"]').setInputFiles(fixturePdf);
  await form.getByRole("button", { name: "Wybierz plik" }).click();
  await saveWorkshopDraftFromComposer(page);
}

function listDeleteAlert(list: import("@playwright/test").Locator) {
  return list.locator("xpath=..").getByRole("alert");
}

async function submitMonthFromPage(page: import("@playwright/test").Page) {
  const submitOpen = page.getByRole("button", { name: "Złóż raport" });
  await expect(submitOpen).toBeEnabled({ timeout: 60_000 });
  await submitOpen.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Oświadczam, że dane w tym raporcie są zgodne z prawdą.").click();
  await dialog.getByRole("button", { name: "Prześlij raport" }).click();
  await expect(page.getByText("Raport złożony.")).toBeVisible({ timeout: 60_000 });
}

test.describe("E09 story 21 workshop list, dialog, and draft delete", () => {
  test("detail dialog accessible name and Edytuj editWorkshop route (REQ-21-02, REQ-21-03)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "FR-114: trainer workshop lists — admin-desktop only");
    const trainer = await loginTrainerPage(page);
    const facilityId = await createFacilityFixture(trainer, {
      name: "Placówka dialog warsztat",
    });
    try {
      await addDraftWorkshopOnMonth(page, "Placówka dialog warsztat");
      const list = workshopListOn(page);
      await workshopRowOpenButton(list, 1).click();
      await expect(page.getByRole("dialog", { name: "Szczegóły warsztatu" })).toBeVisible();
      const editHref = await page.getByRole("link", { name: "Edytuj" }).getAttribute("href");
      expect(editHref).toMatch(new RegExp(`editWorkshop=`));
      expect(editHref).toMatch(new RegExp(`month=${MONTH_YM}`));
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [facilityId] });
    }
  });

  test("draft delete from month, Raporty panel, and Moje warsztaty list (REQ-21-01, REQ-21-04)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "FR-114: trainer workshop lists — admin-desktop only");
    const trainer = await loginTrainerPage(page);
    const facilityId = await createFacilityFixture(trainer, { name: "Placówka lista warsztat" });
    try {
      await addDraftWorkshopOnMonth(page, "Placówka lista warsztat");
      const monthList = workshopListOn(page);
      await monthList.getByRole("button", { name: "Usuń Warsztat 1" }).click();
      await expect(workshopRowOpenButton(monthList, 1)).not.toBeVisible({ timeout: 15_000 });

      await addDraftWorkshopOnMonth(page, "Placówka lista warsztat");
      await page.goto(`/reports?year=2026&tile=${MONTH_YM}`);
      const raportyList = workshopListOn(page);
      await raportyList.getByRole("button", { name: "Usuń Warsztat 1" }).click();
      await expect(workshopRowOpenButton(raportyList, 1)).not.toBeVisible({ timeout: 15_000 });

      await addDraftWorkshopOnMonth(page, "Placówka lista warsztat");
      await page.goto("/months?year=2026");
      const mojeList = mojeWarsztatyWorkshopListOn(page);
      await mojeList.getByRole("button", { name: /^Usuń / }).click();
      await page.waitForURL(/#lista-warsztatow/);
      await expect(mojeWarsztatyWorkshopListOn(page).getByRole("button", { name: /^Usuń / })).toHaveCount(
        0,
      );
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [facilityId] });
    }
  });

  test("submitted month list has no trash (REQ-21-04)", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "FR-114: trainer workshop lists — admin-desktop only");
    const trainer = await loginTrainerPage(page);
    const facilityId = await createFacilityFixture(trainer, { name: "Placówka złożona warsztat" });
    try {
      await addDraftWorkshopOnMonth(page, "Placówka złożona warsztat");
      await submitMonthFromPage(page);
      await expect(page.getByRole("list", { name: "Warsztaty w miesiącu" })).toHaveCount(0);
      await page.goto(`/reports?year=2026&tile=${MONTH_YM}`);
      const raportyList = workshopListOn(page);
      await expect(raportyList.getByRole("button", { name: /^Usuń / })).toHaveCount(0);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [facilityId] });
    }
  });

  test("refused delete shows error on list and keeps row (REQ-21-05)", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "FR-114: trainer workshop lists — admin-desktop only");
    const trainer = await loginTrainerPage(page);
    const facilityId = await createFacilityFixture(trainer, { name: "Placówka błąd warsztat" });
    try {
      await addDraftWorkshopOnMonth(page, "Placówka błąd warsztat");
      const list = workshopListOn(page);
      const trash = list.getByRole("button", { name: "Usuń Warsztat 1" });

      const page2 = await page.context().newPage();
      try {
        await page2.goto(`/months?month=${MONTH_YM}`);
        const list2 = workshopListOn(page2);
        await list2.getByRole("button", { name: "Usuń Warsztat 1" }).click();
        await expect(workshopRowOpenButton(list2, 1)).not.toBeVisible({ timeout: 15_000 });
      } finally {
        await page2.close();
      }

      await trash.click();
      await expect(listDeleteAlert(list)).toHaveText(NOT_FOUND_MESSAGE);
      await expect(workshopRowOpenButton(list, 1)).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [facilityId] });
    }
  });
});