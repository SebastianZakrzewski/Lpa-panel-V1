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

test.describe("E09 story 20 facility archive and dialog", () => {
  test("save on edit lands on /facilities only (REQ-20-07)", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "admin-desktop", "FR-128: trainer facilities — admin-desktop only");
    await page.setViewportSize({ width: 1280, height: 720 });
    await loginTrainer(page);
    await createIncompleteFacility(page, "Placówka zapis przykładowa");

    const facilityList = facilityListOn(page);
    await facilityRowOpenButton(facilityList, "Placówka zapis przykładowa").click();
    await page.getByRole("link", { name: "Edytuj" }).click();
    await page.waitForURL(/\/facilities\/[0-9a-f-]+$/);
    await page.locator('input[name="city"]').fill("Miasto przykładowe");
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
    test.skip(testInfo.project.name === "admin-desktop" || !process.env.SUPABASE_SERVICE_ROLE_KEY, "FR-128: failed archive alert needs service role");
    await page.setViewportSize({ width: 1280, height: 720 });
    await loginTrainer(page);
    await createIncompleteFacility(page, "Placówka błąd przykładowa");

    const facilityList = facilityListOn(page);
    await facilityRowOpenButton(facilityList, "Placówka błąd przykładowa").click();
    const editHref = await page.getByRole("link", { name: "Edytuj" }).getAttribute("href");
    const facilityId = editHref?.split("/").pop() ?? "";
    await page
      .getByRole("dialog", { name: "Placówka błąd przykładowa" })
      .getByRole("button", { name: "Anuluj", exact: true })
      .click();

    const trash = facilityList.getByRole("button", {
      name: "Usuń Placówka błąd przykładowa",
    });
    await trash.click();

    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
    const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const archiveRes = await admin
      .schema("lpa")
      .from("facilities")
      .update({ archived_at: new Date().toISOString() })
      .eq("id", facilityId);
    expect(archiveRes.error).toBeNull();

    await page.getByRole("button", { name: FACILITY_ARCHIVE_DIALOG_CONFIRM_LABEL }).click();
    await expect(page.getByRole("alert")).toHaveText("Nie znaleziono.");
    await expect(facilityRowOpenButton(facilityList, "Placówka błąd przykładowa")).toBeVisible();
  });
});