import { expect, type Page } from "@playwright/test";

export async function chooseHubDropdown(
  page: Page,
  label: string | RegExp,
  optionName: string | RegExp,
): Promise<void> {
  await page.getByRole("button", { name: label }).click();
  await page.getByRole("option", { name: optionName }).click();
}

export async function chooseFacilityKindPrimarySchool(page: Page): Promise<void> {
  await chooseHubDropdown(page, "Rodzaj", /Szkoła podstawowa/i);
}

export async function chooseVoivodeshipMazowieckie(page: Page): Promise<void> {
  await chooseHubDropdown(page, "Województwo", /^mazowieckie$/i);
}

/** Month report editor: empty or existing month add control. */
export async function openAddWorkshopForm(page: Page): Promise<void> {
  const empty = page.getByTestId("add-workshop-empty-month");
  if (await empty.isVisible().catch(() => false)) {
    await empty.click();
  } else {
    const existing = page.getByTestId("add-workshop-existing-month");
    if (await existing.isVisible().catch(() => false)) {
      await existing.click();
    } else {
      const link = page.getByRole("link", { name: /Dodaj warsztat/i }).first();
      if (await link.isVisible().catch(() => false)) {
        await link.click();
      } else {
        await page.getByRole("button", { name: /Dodaj warsztat/i }).click();
      }
    }
  }
  await expect(page.getByTestId("workshop-v2-form")).toBeVisible();
}