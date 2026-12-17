import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

test.describe("E08-08 Pulpit", () => {
  test("login opens Pulpit without add-workshop control (E08-08-REQ-01, E08-08-REQ-07)", async ({
    page,
  }, testInfo) => {
    const isMobile = testInfo.project.name === "trainer-mobile";
    test.skip(testInfo.project.name !== "trainer-desktop" && !isMobile, "E08-08-REQ-08: Pulpit at trainer desktop and mobile viewports");

    const trainer = await createTrainerFixture();
    try {
      await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1280, height: 720 });
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      const pulpitPromo = page.locator('section[aria-labelledby="pulpit-promo-heading"]');
      await expect(pulpitPromo.getByRole("heading", { level: 1 })).toHaveText("Pulpit");
      await expect(page.getByText(/Dzień dobry/)).toBeVisible();
      await expect(page.getByRole("button", { name: "Rok", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: /Dodaj warsztat/i })).toHaveCount(0);
      await expect(page.getByRole("link", { name: /Dodaj warsztat/i })).toHaveCount(0);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("gap links and empty copy at 1280 and 390 (E08-08-REQ-04, E08-08-REQ-06)", async ({
    page,
  }, testInfo) => {
    const isMobile = testInfo.project.name === "trainer-mobile";
    test.skip(testInfo.project.name !== "trainer-desktop" && !isMobile, "E08-08-REQ-08: Pulpit at trainer desktop and mobile viewports");

    const trainer = await createTrainerFixture();
    const { data: facilityRow, error: facilityError } = await trainer.client
      .from("facilities")
      .insert({
        name: "Placówka e2e pulpit",
        kind: "organization",
        owner_trainer_id: trainer.userId,
        city: "Miasto testowe",
        postal_code: "00-000",
      })
      .select("id")
      .single();
    if (facilityError || !facilityRow) {
      throw new Error(facilityError?.message ?? "facility insert failed");
    }
    const facilityId = facilityRow.id;

    try {
      await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1280, height: 720 });
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit/);

      await expect(page.getByRole("heading", { name: "Do uzupełnienia" })).toBeVisible();
      await expect(page.getByRole("link", { name: /Placówka e2e pulpit/ }).first()).toBeVisible();
      await expect(page.getByRole("link", { name: /2026/ }).first()).toBeVisible();

      const facilityLink = page.getByRole("link", { name: /Placówka e2e pulpit/ }).first();
      await expect(facilityLink).toHaveAttribute("href", `/facilities/${facilityId}`);
    } finally {
      await cleanupTrainerAndFacilities({
        userIds: [trainer.userId],
        facilityIds: [facilityId],
      });
    }
  });
});