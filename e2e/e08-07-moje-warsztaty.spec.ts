import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

test.describe("E08-07 Moje warsztaty", () => {
  test("trainer shell has five destinations at 1280 and 390 (E08-07-REQ-10)", async ({
    page,
  }, testInfo) => {
    const trainer = await createTrainerFixture();
    const isMobile = testInfo.project.name === "trainer-mobile";
    try {
      await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1280, height: 720 });
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      if (isMobile) {
        await page.getByRole("button", { name: "Menu", exact: true }).click();
      }
      const mainNav = isMobile
        ? page
            .getByRole("dialog", { name: "Menu", exact: true })
            .getByRole("navigation", { name: "Trener", exact: true })
        : page.getByRole("navigation", { name: "Trener", exact: true });
      await expect(mainNav.getByRole("link", { name: "Pulpit", exact: true })).toHaveCount(1);
      await expect(mainNav.getByRole("link", { name: "Raporty", exact: true })).toHaveCount(1);
      await expect(mainNav.getByRole("link", { name: "Moje warsztaty", exact: true })).toHaveCount(1);
      await expect(mainNav.getByRole("link", { name: "Placówki", exact: true })).toHaveCount(1);
      await expect(mainNav.getByRole("link", { name: "Rozliczenia", exact: true })).toHaveCount(1);
      await expect(
        page.getByRole("navigation", { name: "Trener, telefon" }).getByRole("link", {
          name: "Profil",
          exact: true,
        }),
      ).toHaveCount(0);
      if (isMobile) {
        await expect(
          page.getByRole("dialog", { name: "Menu", exact: true }).getByRole("link", {
            name: "Profil",
            exact: true,
          }),
        ).toHaveCount(1);
      }
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("facility list has no add-workshop control (E08-07-REQ-08)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);
      await page.goto("/facilities");
      await expect(page.getByRole("button", { name: /Dodaj warsztat/i })).toHaveCount(0);
      await expect(page.getByRole("link", { name: /Dodaj warsztat/i })).toHaveCount(0);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("workshops hub and reporting hub are separate (E08-07-REQ-01)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);
      await page.goto("/months");
      await expect(page.getByRole("heading", { name: "Moje warsztaty", level: 1 })).toBeVisible();
      await expect(page.getByRole("tab", { name: "Widok miesięczny" })).toHaveCount(0);
      await page.goto("/reports");
      await expect(page.getByRole("heading", { name: "Raporty", level: 1 })).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });
});