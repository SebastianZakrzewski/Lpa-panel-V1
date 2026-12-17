import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

test.describe("E05 mail login return path", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-208: mobile mail login journey");
  });

  test("mail month link returns after login (E05-REQ-43, E05-REQ-44)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    try {
      await page.goto("/months?month=2026-05");
      await page.waitForURL(/\/login\?returnPath=/);
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/reports\?month=2026-05/);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("rejects https absolute returnPath (E05-REQ-45)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    try {
      await page.goto(
        `/login?returnPath=${encodeURIComponent("https://evil.example.com/phish")}`,
      );
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit$/);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("rejects protocol-relative returnPath (E05-REQ-45)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    try {
      await page.goto(`/login?returnPath=${encodeURIComponent("//evil.example.com/phish")}`);
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit$/);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("rejects encoded protocol-relative returnPath (E05-REQ-45)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    try {
      await page.goto(
        `/login?returnPath=${encodeURIComponent("/%2F%2Fevil.example.com/phish")}`,
      );
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit$/);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("SCR-01 without returnPath opens role home (E05-REQ-46)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/pulpit$/);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });
});