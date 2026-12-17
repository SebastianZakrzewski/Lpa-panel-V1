import { expect, test } from "@playwright/test";

import { latestConfirmationLink, submitSignup } from "./helpers/auth-signup";
import {
  FACILITY_ARCHIVE_DIALOG_CONFIRM_LABEL,
  FACILITY_ARCHIVE_DIALOG_TITLE,
} from "@/features/facilities/domain/facility-messages";
import { facilityListOn, facilityRowOpenButton } from "./helpers/trainer-hub-list-locators";

async function loginTrainer(page: import("@playwright/test").Page) {
  const email = `trainer-archive-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  await submitSignup(page, email, password);
  const confirmHref = await latestConfirmationLink(email);
  await page.goto(confirmHref);
  await page.waitForURL(/\/company/, { timeout: 30_000 });
  return { email, password };
}

async function createIncompleteFacility(page: import("@playwright/test").Page, name: string) {
  await page.goto("/facilities/new");
  await page.locator('input[name="name"]').fill(name);
  await page.getByRole("button", { name: "Rodzaj", exact: true }).click();
  await page.getByRole("option", { name: "Szkoła podstawowa", exact: true }).click();
  await page.getByRole("button", { name: "Zapisz placówkę" }).click();
  await page.waitForURL(/\/facilities$/);
}

async function openFacilityEditPage(page: import("@playwright/test").Page, facilityName: string) {
  const facilityList = facilityListOn(page);
  await facilityRowOpenButton(facilityList, facilityName).click();
  const editHref = await page.getByRole("link", { name: "Edytuj" }).getAttribute("href");
  expect(editHref).toMatch(/^\/facilities\/[0-9a-f-]+$/);
  await page
    .getByRole("dialog", { name: facilityName })
    .getByRole("button", { name: "Anuluj", exact: true })
    .click();
  await page.goto(editHref!);
  await expect(page.getByRole("heading", { name: "Placówka", level: 1 })).toBeVisible();
}

test.describe("E09 story 20 facility archive and dialog", () => {
  test("save on edit lands on /facilities only (REQ-20-07)", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "FR-128: trainer facilities — admin-desktop only");
    await page.setViewportSize({ width: 1280, height: 720 });
    await loginTrainer(page);
    await createIncompleteFacility(page, "Placówka zapis przykładowa");
    await openFacilityEditPage(page, "Placówka zapis przykładowa");

    const cityField = page.getByRole("textbox", { name: "Miejscowość" });
    await expect(cityField).toHaveValue("");
    await cityField.fill("Miasto przykładowe");
    await page.getByRole("button", { name: "Zapisz placówkę" }).click();
    await page.waitForURL(/\/facilities$/);
    await expect(page).not.toHaveURL(/\/facilities\/[0-9a-f-]+$/);
  });

  test("detail dialog accessible name matches facility name (REQ-20-06)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "FR-128: trainer facilities — admin-desktop only");
    await page.setViewportSize({ width: 1280, height: 720 });
    await loginTrainer(page);
    await createIncompleteFacility(page, "Placówka dialog przykładowa");

    const facilityList = facilityListOn(page);
    await facilityRowOpenButton(facilityList, "Placówka dialog przykładowa").click();
    await expect(
      page.getByRole("dialog", { name: "Placówka dialog przykładowa" }),
    ).toBeVisible();
  });

  test("archive confirm removes row; cancel keeps row (REQ-20-04, REQ-20-05)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "FR-128: trainer facilities — admin-desktop only");
    await page.setViewportSize({ width: 1280, height: 720 });
    await loginTrainer(page);
    await createIncompleteFacility(page, "Placówka anuluj przykładowa");
    await createIncompleteFacility(page, "Placówka usuń przykładowa");

    const facilityList = facilityListOn(page);
    const cancelRow = facilityList.getByRole("button", {
      name: "Usuń Placówka anuluj przykładowa",
    });
    await cancelRow.click();
    await expect(page.getByRole("dialog", { name: FACILITY_ARCHIVE_DIALOG_TITLE })).toBeVisible();
    await page.getByRole("button", { name: "Anuluj", exact: true }).click();
    await expect(page.getByRole("dialog", { name: FACILITY_ARCHIVE_DIALOG_TITLE })).not.toBeVisible();
    await expect(facilityRowOpenButton(facilityList, "Placówka anuluj przykładowa")).toBeVisible();

    const deleteRow = facilityList.getByRole("button", {
      name: "Usuń Placówka usuń przykładowa",
    });
    await deleteRow.click();
    await page.getByRole("button", { name: FACILITY_ARCHIVE_DIALOG_CONFIRM_LABEL }).click();
    await expect(page.getByRole("dialog", { name: FACILITY_ARCHIVE_DIALOG_TITLE })).not.toBeVisible({
      timeout: 15_000,
    });
    await expect(facilityRowOpenButton(facilityList, "Placówka usuń przykładowa")).not.toBeVisible({
      timeout: 15_000,
    });
    await expect(facilityRowOpenButton(facilityList, "Placówka anuluj przykładowa")).toBeVisible();
  });

  test("failed archive shows Nie znaleziono on the list (REQ-20-03, REQ-20-05)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "FR-128: trainer facilities — admin-desktop only");
    await page.setViewportSize({ width: 1280, height: 720 });
    await loginTrainer(page);
    await createIncompleteFacility(page, "Placówka błąd przykładowa");

    const facilityList = facilityListOn(page);
    const facilityName = "Placówka błąd przykładowa";
    const trash = facilityList.getByRole("button", { name: `Usuń ${facilityName}` });
    await trash.click();
    await expect(page.getByRole("dialog", { name: FACILITY_ARCHIVE_DIALOG_TITLE })).toBeVisible();

    const page2 = await page.context().newPage();
    try {
      await page2.goto("/facilities");
      const list2 = facilityListOn(page2);
      await list2.getByRole("button", { name: `Usuń ${facilityName}` }).click();
      await page2.getByRole("button", { name: FACILITY_ARCHIVE_DIALOG_CONFIRM_LABEL }).click();
      await expect(page2.getByRole("dialog", { name: FACILITY_ARCHIVE_DIALOG_TITLE })).not.toBeVisible({
        timeout: 15_000,
      });
      await expect(facilityRowOpenButton(list2, facilityName)).not.toBeVisible({ timeout: 15_000 });
    } finally {
      await page2.close();
    }

    await page.getByRole("button", { name: FACILITY_ARCHIVE_DIALOG_CONFIRM_LABEL }).click();
    await expect(page.getByRole("main").getByRole("alert")).toHaveText("Nie znaleziono.");
    await expect(facilityRowOpenButton(facilityList, facilityName)).toBeVisible();
  });
});