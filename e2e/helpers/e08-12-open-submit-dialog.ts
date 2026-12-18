import path from "node:path";

import { expect, type Page } from "@playwright/test";

import {
  fillOwnUnpaidWorkshopV2Draft,
  saveWorkshopDraftFromComposer,
  waitForWorkshopConfirmationUploaded,
} from "./submit-declaration";

/** Opens SCR-21 on a draft month (adds a workshop if the month has none). */
export async function openSubmitDialogOnMonth(page: Page, monthYm: string): Promise<void> {
  await page.goto(`/months?month=${monthYm}`);

  const workshopList = page.getByRole("list", { name: "Warsztaty w miesiącu" });
  if ((await workshopList.getByRole("listitem").count()) === 0) {
    const addWorkshop = page
      .getByRole("button", { name: "Dodaj warsztat" })
      .or(page.getByRole("link", { name: "Dodaj warsztat" }));
    await addWorkshop.click();
    await expect(page.getByTestId("workshop-v2-form")).toBeVisible();

    await fillOwnUnpaidWorkshopV2Draft(page, {
      dateFrom: `${monthYm}-10`,
    });

    const form = page.getByTestId("workshop-v2-form");
    const fixturePdf = path.join(process.cwd(), "tests/fixtures/minimal.pdf");
    await form.locator('input[type="file"]').setInputFiles(fixturePdf);
    await form.getByRole("button", { name: "Wgraj plik" }).click();
    await waitForWorkshopConfirmationUploaded(form);
    await saveWorkshopDraftFromComposer(page);
    await expect(
      page.getByRole("list", { name: "Warsztaty w miesiącu" }).getByText("Warsztat 1"),
    ).toBeVisible({ timeout: 60_000 });
  }

  const submitOpen = page.getByRole("button", { name: "Złóż raport" });
  await expect(submitOpen).toBeEnabled({ timeout: 60_000 });
  await submitOpen.click();
  await expect(page.getByRole("dialog")).toBeVisible();
}