import { expect, test } from "@playwright/test";

import { latestConfirmationLink, submitSignup } from "./helpers/auth-signup";
import { facilityListOn, facilityRowOpenButton } from "./helpers/trainer-hub-list-locators";

async function loginTrainer(page: import("@playwright/test").Page) {
  const email = `trainer-v2-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  await submitSignup(page, email, password);
  const confirmHref = await latestConfirmationLink(email);
  await page.goto(confirmHref);
  await page.waitForURL(/\/company/, { timeout: 30_000 });
  return { email, password };
}

test.describe("E08-05 facility form v2 and list filters", () => {
  test("desktop trainer saves complete five-field facility without badge @1280", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await loginTrainer(page);
    await page.goto("/facilities/new");
    await page.locator('input[name="name"]').fill("Placówka przykładowa B");
    await page.getByRole("button", { name: "Rodzaj", exact: true }).click();
    await page.getByRole("option", { name: "Szkoła podstawowa", exact: true }).click();
    await page.locator('input[name="city"]').fill("Miasto przykładowe");
    await page.locator('input[name="postalCode"]').fill("00-001");
    await page.getByRole("button", { name: "Województwo", exact: true }).click();
    await page.getByRole("option", { name: "mazowieckie", exact: true }).click();
    await page.getByRole("button", { name: "Zapisz placówkę" }).click();
    await page.waitForURL(/\/facilities$/);
    const facilityList = facilityListOn(page);
    await expect(facilityRowOpenButton(facilityList, "Placówka przykładowa B")).toBeVisible();
    await expect(page.getByText("Niekompletna")).not.toBeVisible();
  });

  test("mobile list filter empty state @390", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginTrainer(page);
    await page.goto("/facilities/new");
    await page.locator('input[name="name"]').fill("Alfa placówka");
    await page.getByRole("button", { name: "Rodzaj", exact: true }).click();
    await page.getByRole("option", { name: "Szkoła podstawowa", exact: true }).click();
    await page.getByRole("button", { name: "Zapisz placówkę" }).click();
    await page.waitForURL(/\/facilities$/);
    await page.locator('input[name="q"]').fill("brak-takiej-nazwy");
    await expect(page.getByText("Nic nie pasuje.")).toBeVisible({ timeout: 15_000 });
    await page.getByRole("status").getByRole("button", { name: "Wyczyść filtr" }).click();
    await expect(page.getByText("Alfa placówka")).toBeVisible();
  });

  test("keyboard focus through facility list filters @1280", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await loginTrainer(page);
    await page.goto("/facilities/new");
    await page.locator('input[name="name"]').fill("Filter focus placówka");
    await page.getByRole("button", { name: "Rodzaj", exact: true }).click();
    await page.getByRole("option", { name: "Szkoła podstawowa", exact: true }).click();
    await page.getByRole("button", { name: "Zapisz placówkę" }).click();
    await page.waitForURL(/\/facilities$/);
    const search = page.locator('input[name="q"]');
    await search.focus();
    await expect(search).toBeFocused();
    await page.keyboard.press("Tab");
    const voivodeshipPill = page.getByRole("button", { name: "Województwo", exact: true });
    await expect(voivodeshipPill).toBeFocused();
    await search.fill("Filter");
    const clearFilter = page.getByRole("button", { name: "Wyczyść filtr" });
    await expect(clearFilter).toBeVisible();
    await clearFilter.focus();
    await expect(clearFilter).toBeFocused();
  });

  test("keyboard reaches filters and save on facility form", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await loginTrainer(page);
    await page.goto("/facilities/new");
    await page.keyboard.press("Tab");
    let reachedSave = false;
    for (let i = 0; i < 40; i++) {
      const name = await page.evaluate(() => (document.activeElement as HTMLElement | null)?.tagName);
      if (name === "BUTTON" && (await page.evaluate(() => document.activeElement?.textContent))?.includes("Zapisz")) {
        reachedSave = true;
        break;
      }
      await page.keyboard.press("Tab");
    }
    expect(reachedSave).toBe(true);
  });
});