import { expect, test } from "@playwright/test";
import path from "node:path";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  E2E_LATE_REPORT_MONTH_QUERY,
  E2E_ON_TIME_REPORT_MONTH_QUERY,
  setTrainerReportingMonthOnly,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

test.describe("E04.2 lateness and backlog submit", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-207: mobile lateness journey");
  });

  async function loginTrainer(page: import("@playwright/test").Page, email: string) {
    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await page.waitForURL(/\/months/);
  }

  test("late chip, sentence, zero submit, three chips, read-only (E04-REQ-40–41, 47, 50–52, 57)", async ({
    page,
  }) => {
    const trainer = await createTrainerFixture();

    let failure: unknown;
    try {
      await loginTrainer(page, trainer.email);

      await page.goto(`/months?month=${E2E_LATE_REPORT_MONTH_QUERY}`);
      await page.waitForURL(/\/months\?month=/);

      const timingSlot = page.getByLabel("Miejsce na chip terminu");
      await expect(timingSlot.getByText("Spóźniony")).toHaveCount(1);
      await expect(
        page.getByText("Raport jest spóźniony. Złożenie jest nadal możliwe."),
      ).toBeVisible();

      await page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }).click();
      await expect(page.getByText("Zerowy", { exact: true })).toBeVisible();
      const submit = page.getByRole("button", { name: "Złóż raport" });
      await expect(submit).toBeEnabled();
      await submit.click();

      await expect(
        page.getByText("Raport złożony. Poprawki przyjmuje Fundacja poza panelem."),
      ).toBeVisible();
      const live = page.locator('[aria-live="polite"]');
      await expect(live.getByText("Złożony", { exact: true })).toBeVisible();
      await expect(live.getByText("Zerowy", { exact: true })).toBeVisible();
      await expect(live.getByLabel("Miejsce na chip terminu").getByText("Spóźniony")).toHaveCount(1);
      await expect(page.getByRole("button", { name: "Złóż raport" })).toHaveCount(0);
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
      } catch (cleanupErr) {
        console.error("E04.2 late submit cleanup failed:", cleanupErr);
        if (!failure) {
          throw cleanupErr;
        }
      }
    }
    if (failure) {
      throw failure;
    }
  });

  test("missing file still blocks late submit (E04-REQ-48)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    const facilityName = `Placówka E042 ${crypto.randomUUID().slice(0, 8)}`;
    const facilityId = await createFacilityFixture(trainer, { name: facilityName });

    let failure: unknown;
    try {
      await loginTrainer(page, trainer.email);

      await page.goto(`/months?month=${E2E_LATE_REPORT_MONTH_QUERY}`);
      await page.waitForURL(/\/months\?month=/);
      await page.getByRole("button", { name: "Dodaj warsztat" }).click();
      await page.getByRole("button", { name: "Zapisz szkic" }).click();
      await expect(page.getByLabel("Lista braków").getByText("plik")).toBeVisible();
      await expect(page.getByRole("button", { name: "Złóż raport" })).toBeDisabled();
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({
          userIds: [trainer.userId],
          facilityIds: [facilityId],
        });
      } catch (cleanupErr) {
        console.error("E04.2 late file gap cleanup failed:", cleanupErr);
        if (!failure) {
          throw cleanupErr;
        }
      }
    }
    if (failure) {
      throw failure;
    }
  });

  test("incomplete facility still blocks late submit (E04-REQ-49)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    const facilityName = `Placówka E042F ${crypto.randomUUID().slice(0, 8)}`;
    const facilityId = await createFacilityFixture(trainer, {
      name: facilityName,
      postalCode: null,
      phone: null,
    });

    let failure: unknown;
    try {
      await loginTrainer(page, trainer.email);

      await page.goto(`/months?month=${E2E_LATE_REPORT_MONTH_QUERY}`);
      await page.waitForURL(/\/months\?month=/);
      await page.getByRole("button", { name: "Dodaj warsztat" }).click();
      await page.getByLabel("Placówka").selectOption({ label: facilityName });
      await page.getByRole("button", { name: "Zapisz szkic" }).click();
      await expect(page.getByLabel("Lista braków").getByText(/uzupełnij placówkę/)).toBeVisible();
      await expect(page.getByRole("button", { name: "Złóż raport" })).toBeDisabled();
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({
          userIds: [trainer.userId],
          facilityIds: [facilityId],
        });
      } catch (cleanupErr) {
        console.error("E04.2 facility gap cleanup failed:", cleanupErr);
        if (!failure) {
          throw cleanupErr;
        }
      }
    }
    if (failure) {
      throw failure;
    }
  });

  test("on_time month hides timing sentences (E04-REQ-43)", async ({ page }) => {
    const trainer = await createTrainerFixture();

    let failure: unknown;
    try {
      await loginTrainer(page, trainer.email);

      await page.goto(`/months?month=${E2E_ON_TIME_REPORT_MONTH_QUERY}`);
      await page.waitForURL(/\/months\?month=/);
      await expect(
        page.getByText("Raport jest spóźniony. Złożenie jest nadal możliwe."),
      ).toHaveCount(0);
      await expect(
        page.getByText("Ten miesiąc jest zaległy. Złóż raport zerowy albo raport z warsztatami."),
      ).toHaveCount(0);
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({ userIds: [trainer.userId], facilityIds: [] });
      } catch (cleanupErr) {
        console.error("E04.2 on_time cleanup failed:", cleanupErr);
        if (!failure) {
          throw cleanupErr;
        }
      }
    }
    if (failure) {
      throw failure;
    }
  });

  test("backlog zero and workshop submit stay Zaległy; skip leaves others open (E04-REQ-42, 53–56)", async ({
    page,
  }) => {
    const trainer = await createTrainerFixture();
    setTrainerReportingMonthOnly(trainer.userId, "2026-04-01");
    const facilityName = `Placówka E042B ${crypto.randomUUID().slice(0, 8)}`;
    const facilityId = await createFacilityFixture(trainer, { name: facilityName });

    let failure: unknown;
    try {
      await loginTrainer(page, trainer.email);

      const list = page.getByRole("list");
      const janRow = list.getByRole("listitem").filter({ hasText: "01.2026" });
      await expect(janRow.getByText("Zaległy")).toBeVisible();
      await expect(janRow.getByText(BACKLOG_TRAINER_SENTENCE)).toHaveCount(0);

      await list.getByRole("link", { name: "01.2026" }).click();
      await page.waitForURL(/\/months\?month=2026-01/);
      await expect(
        page.getByText("Ten miesiąc jest zaległy. Złóż raport zerowy albo raport z warsztatami."),
      ).toBeVisible();
      await page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }).click();
      await page.getByRole("button", { name: "Złóż raport" }).click();
      await expect(page.getByLabel("Miejsce na chip terminu").getByText("Zaległy")).toHaveCount(1);

      await page.goto("/months");
      await page.waitForURL(/\/months$/);
      const marRow = list.getByRole("listitem").filter({ hasText: "03.2026" });
      await expect(marRow.getByText("Brak")).toBeVisible();
      await expect(marRow.getByText("Zaległy")).toBeVisible();

      await list.getByRole("link", { name: "02.2026" }).click();
      await page.waitForURL(/\/months\?month=2026-02/);
      await page.getByRole("button", { name: "Dodaj warsztat" }).click();
      await page.getByRole("button", { name: "Zapisz szkic" }).click();
      const fixturePdf = path.join(process.cwd(), "tests/fixtures/minimal.pdf");
      await page.locator('input[type="file"]').setInputFiles(fixturePdf);
      await page.getByRole("button", { name: "Wybierz plik" }).click();
      await expect(page.getByLabel("Lista braków").getByText("plik")).toBeHidden({
        timeout: 60_000,
      });
      await page.getByRole("button", { name: "Złóż raport" }).click();
      await expect(page.getByLabel("Miejsce na chip terminu").getByText("Zaległy")).toHaveCount(1);
    } catch (err) {
      failure = err;
    } finally {
      try {
        await cleanupTrainerAndFacilities({
          userIds: [trainer.userId],
          facilityIds: [facilityId],
        });
      } catch (cleanupErr) {
        console.error("E04.2 backlog cleanup failed:", cleanupErr);
        if (!failure) {
          throw cleanupErr;
        }
      }
    }
    if (failure) {
      throw failure;
    }
  });
});

const BACKLOG_TRAINER_SENTENCE =
  "Ten miesiąc jest zaległy. Złóż raport zerowy albo raport z warsztatami.";