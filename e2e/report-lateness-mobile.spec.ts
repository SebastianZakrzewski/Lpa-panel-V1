import { expect, test } from "@playwright/test";
import path from "node:path";

import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  setTrainerReportingMonthOnly,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";

function warsawYmd(): { year: number; month: number; day: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Warsaw",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    })
      .formatToParts(new Date())
      .map((part) => [part.type, part.value]),
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
  };
}

function monthQuery(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** Ordinary month that is late under real Warsaw clock (day 6+ of the following month). */
function pickLateOrdinaryMonth(): string {
  const { year, month } = warsawYmd();
  if (month === 1) {
    return monthQuery(year - 1, 12);
  }
  return monthQuery(year, month - 1);
}

function pickCurrentOrdinaryMonth(): string {
  const { year, month } = warsawYmd();
  return monthQuery(year, month);
}

test.describe("E04.2 lateness and backlog submit", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-207: mobile lateness journey");
  });

  test("late chip, sentence, zero submit, three chips, read-only (E04-REQ-40–41, 47, 50–52, 57)", async ({
    page,
  }) => {
    const trainer = await createTrainerFixture();
    const lateMonth = pickLateOrdinaryMonth();

    let failure: unknown;
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/months/);

      await page.goto(`/months?month=${lateMonth}`);
      await page.waitForURL(/\/months\?month=/);

      const timingSlot = page.getByLabel("Miejsce na chip terminu");
      await expect(timingSlot.getByText("Spóźniony")).toHaveCount(1);
      await expect(
        page.getByText("Raport jest spóźniony. Złożenie jest nadal możliwe."),
      ).toBeVisible();

      await page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }).click();
      await expect(page.getByText("Zerowy")).toBeVisible();
      const submit = page.getByRole("button", { name: "Złóż raport" });
      await expect(submit).toBeEnabled();
      await submit.click();

      await expect(
        page.getByText("Raport złożony. Poprawki przyjmuje Fundacja poza panelem."),
      ).toBeVisible();
      await expect(page.getByText("Złożony")).toBeVisible();
      await expect(page.getByText("Zerowy")).toBeVisible();
      await expect(timingSlot.getByText("Spóźniony")).toHaveCount(1);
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
    const lateMonth = pickLateOrdinaryMonth();

    let failure: unknown;
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/months/);

      await page.goto(`/months?month=${lateMonth}`);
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

  test("on_time month hides timing sentences (E04-REQ-43)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    const onTimeMonth = pickCurrentOrdinaryMonth();

    let failure: unknown;
    try {
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/months/);

      await page.goto(`/months?month=${onTimeMonth}`);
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
      await page.goto("/login");
      await page.locator('input[name="email"]').fill(trainer.email);
      await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
      await page.getByRole("button", { name: "Zaloguj" }).click();
      await page.waitForURL(/\/months/);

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