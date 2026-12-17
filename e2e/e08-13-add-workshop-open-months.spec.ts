import { expect, test } from "@playwright/test";

import {
  cleanupTrainerAndFacilities,
  createTrainerFixture,
  setTrainerFirstReportingMonth,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
import { buildMonthEditorHref } from "../features/report/domain/moje-warsztaty-routing";
import { seedTrainerWithNoOpenMonths } from "./helpers/e08-12-screenshot-setup";

async function loginTrainer(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
  await page.getByRole("button", { name: "Zaloguj" }).click();
  await page.waitForURL(/\/pulpit/);
}

test.describe("E08-13 add workshop open months (W2, no SCR-22)", () => {
  test("0 open months: disabled pill on Moje warsztaty and Raporty", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-13-REQ-01: requires service role for local Supabase");

    const trainer = await seedTrainerWithNoOpenMonths();
    try {
      await loginTrainer(page, trainer.email);
      await page.goto("/months?year=2026");
      await expect(page.getByTestId("add-workshop-disabled-pill")).toBeVisible();

      await page.goto("/reports?year=2026");
      await expect(page.getByTestId("add-workshop-disabled-pill")).toBeVisible();
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("1 open month: direct add link without month picker", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-13-REQ-01: requires service role for local Supabase");

    const trainer = await createTrainerFixture();
    setTrainerFirstReportingMonth(trainer.userId, "2026-12-01");
    try {
      await loginTrainer(page, trainer.email);
      const expectedHref = buildMonthEditorHref("2026-12", { newWorkshop: true, returnTo: "months" });

      await page.goto("/months?year=2026");
      await expect(page.getByTestId("add-workshop-open-picker")).toHaveCount(0);
      const monthsControls = page.locator('section[aria-labelledby="moje-warsztaty-controls"]');
      const addMonths = monthsControls.getByRole("link", { name: /\+ Dodaj warsztat/i });
      await expect(addMonths).toBeVisible();
      await expect(addMonths).toHaveAttribute("href", expectedHref);
      await expect(page.getByText("Za który miesiąc?")).toHaveCount(0);

      await page.goto("/reports?year=2026");
      await expect(page.getByTestId("add-workshop-open-picker")).toHaveCount(0);
      await expect(page.getByText("Za który miesiąc?")).toHaveCount(0);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });

  test("2+ open months: direct editor link without SCR-22 month picker", async ({ page }) => {
    test.skip(!process.env.SUPABASE_SERVICE_ROLE_KEY, "E08-13-REQ-01: requires service role for local Supabase");

    const trainer = await createTrainerFixture();
    setTrainerFirstReportingMonth(trainer.userId, "2026-10-01");
    try {
      await loginTrainer(page, trainer.email);
      const expectedHref = buildMonthEditorHref("2026-12", { newWorkshop: true, returnTo: "months" });

      await page.goto("/months?year=2026");
      await expect(page.getByTestId("add-workshop-open-picker")).toHaveCount(0);
      const monthsControls = page.locator('section[aria-labelledby="moje-warsztaty-controls"]');
      const addLink = monthsControls.getByRole("link", { name: /\+ Dodaj warsztat/i });
      await expect(addLink).toBeVisible();
      await expect(addLink).toHaveAttribute("href", expectedHref);
      await expect(page.getByRole("dialog", { name: /Za który miesiąc/i })).toHaveCount(0);

      await page.goto("/reports?year=2026");
      await expect(page.getByTestId("add-workshop-open-picker")).toHaveCount(0);
      await expect(page.getByText("Za który miesiąc?")).toHaveCount(0);
    } finally {
      await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
    }
  });
});