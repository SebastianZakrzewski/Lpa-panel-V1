import { expect, test } from "@playwright/test";

import {
  classifyMonthTimingForE2e,
  resolveE2eTimingMonthQueries,
} from "./support/e04-timing-months";
import {
  cleanupTrainerAndFacilities,
  createFacilityFixture,
  createTrainerFixture,
  setTrainerReportingMonthOnly,
  TRAINER_PASSWORD,
} from "../tests/support/fixtures";
import {
  completeSubmitDeclaration,
  fillOwnUnpaidWorkshopV2Draft,
  saveWorkshopDraftFromComposer,
  uploadMinimalWorkshopPdf,
} from "./helpers/submit-declaration";
import { workshopListOn, workshopRowOpenButton } from "./helpers/trainer-hub-list-locators";

type CleanupJob = { userIds: string[]; facilityIds: string[] };

const pendingCleanups: CleanupJob[] = [];

function scheduleCleanup(job: CleanupJob): void {
  pendingCleanups.push(job);
}

test.describe("E04.2 lateness and backlog submit", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "trainer-mobile", "SEL-207: mobile lateness journey");
  });

  test.afterEach(async () => {
    while (pendingCleanups.length > 0) {
      const job = pendingCleanups.pop()!;
      await cleanupTrainerAndFacilities(job);
    }
  });

  async function loginTrainer(page: import("@playwright/test").Page, email: string) {
    await page.goto("/login");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(TRAINER_PASSWORD);
    await page.getByRole("button", { name: "Zaloguj" }).click();
    await page.waitForURL(/\/pulpit/);
  }

  test("late chip, sentence, zero submit, three chips, read-only (E04-REQ-40–41, 47, 50–52, 57)", async ({
    page,
  }) => {
    const trainer = await createTrainerFixture();
    scheduleCleanup({ userIds: [trainer.userId], facilityIds: [] });

    const { lateMonthQuery } = resolveE2eTimingMonthQueries();
    expect(classifyMonthTimingForE2e(lateMonthQuery)).toBe("late");

    await loginTrainer(page, trainer.email);

    await page.goto(`/months?month=${lateMonthQuery}`);
    await page.waitForURL(/\/reports\?month=/);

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
    await completeSubmitDeclaration(page);

    await expect(
      page.getByText("Raport złożony. Poprawki przyjmuje Fundacja poza panelem."),
    ).toBeVisible();
    const live = page.locator('[aria-live="polite"]');
    await expect(live.getByText("Złożony", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Podsumowanie raportu" }).getByText("Zerowy", { exact: true }),
    ).toBeVisible();
    await expect(live.getByLabel("Miejsce na chip terminu").getByText("Spóźniony")).toHaveCount(1);
    await expect(page.getByRole("button", { name: "Złóż raport" })).toHaveCount(0);
  });

  test("missing file still blocks late submit (E04-REQ-48)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    const facilityName = `Placówka E042 ${crypto.randomUUID().slice(0, 8)}`;
    const facilityId = await createFacilityFixture(trainer, { name: facilityName });
    scheduleCleanup({ userIds: [trainer.userId], facilityIds: [facilityId] });

    const { lateMonthQuery } = resolveE2eTimingMonthQueries();
    expect(classifyMonthTimingForE2e(lateMonthQuery)).toBe("late");

    await loginTrainer(page, trainer.email);

    await page.goto(`/months?month=${lateMonthQuery}`);
    await page.waitForURL(/\/reports\?month=/);
    await page.getByRole("button", { name: "Dodaj warsztat" }).click();
    await fillOwnUnpaidWorkshopV2Draft(page, {
      facilityLabel: facilityName,
      dateFrom: `${lateMonthQuery}-12`,
    });
    await saveWorkshopDraftFromComposer(page);
    await expect(page.getByRole("list", { name: "Warsztaty w miesiącu" })).toBeVisible();
    const blocked = page.getByRole("alert", { name: "Złożenie jest zablokowane" });
    await expect(blocked.getByText("plik")).toBeVisible();
    await expect(page.getByRole("button", { name: "Złóż raport" })).toBeDisabled();
  });

  test("on_time month hides timing sentences (E04-REQ-43)", async ({ page }) => {
    const trainer = await createTrainerFixture();
    scheduleCleanup({ userIds: [trainer.userId], facilityIds: [] });

    const { onTimeMonthQuery } = resolveE2eTimingMonthQueries();
    expect(classifyMonthTimingForE2e(onTimeMonthQuery)).toBe("on_time");

    await loginTrainer(page, trainer.email);

    await page.goto(`/months?month=${onTimeMonthQuery}`);
    await page.waitForURL(/\/reports\?month=/);
    await expect(
      page.getByText("Raport jest spóźniony. Złożenie jest nadal możliwe."),
    ).toHaveCount(0);
    await expect(
      page.getByText("Ten miesiąc jest zaległy. Złóż raport zerowy albo raport z warsztatami."),
    ).toHaveCount(0);
  });

  test("backlog zero and workshop submit stay Zaległy; skip leaves others open (E04-REQ-42, 53–56)", async ({
    page,
  }) => {
    const trainer = await createTrainerFixture();
    setTrainerReportingMonthOnly(trainer.userId, "2026-04-01");
    const facilityName = `Placówka E042B ${crypto.randomUUID().slice(0, 8)}`;
    const facilityId = await createFacilityFixture(trainer, { name: facilityName });
    scheduleCleanup({ userIds: [trainer.userId], facilityIds: [facilityId] });

    await loginTrainer(page, trainer.email);
    await page.goto("/reports?year=2026");

    await expect(page.getByRole("button", { name: /Styczeń/ })).toBeVisible();
    await page.goto("/months?month=2026-01");
    await page.waitForURL(/\/reports\?month=2026-01/);
    await expect(
      page.getByText("Ten miesiąc jest zaległy. Złóż raport zerowy albo raport z warsztatami."),
    ).toBeVisible();
    await page.getByRole("button", { name: "Brak warsztatów w tym miesiącu" }).click();
    await page.getByRole("button", { name: "Złóż raport" }).click();
    await completeSubmitDeclaration(page);
    await expect(page.getByLabel("Miejsce na chip terminu").getByText("Zaległy")).toHaveCount(1);

    await page.goto("/reports?year=2026");
    await page.waitForURL(/\/reports/);
    const marTile = page.getByRole("button", { name: /Marzec/ });
    await expect(marTile.getByText("Do zaraportowania")).toBeVisible();

    await page.goto("/months?month=2026-02");
    await page.waitForURL(/\/reports\?month=2026-02/);
    await page.getByRole("button", { name: "Dodaj warsztat" }).click();
    await fillOwnUnpaidWorkshopV2Draft(page, {
      facilityLabel: facilityName,
      dateFrom: "2026-02-12",
    });
    await saveWorkshopDraftFromComposer(page);
    const workshopList = workshopListOn(page);
    await workshopRowOpenButton(workshopList, 1).click();
    await page.getByRole("button", { name: "Edytuj" }).click();
    await uploadMinimalWorkshopPdf(page);
    await saveWorkshopDraftFromComposer(page);
    await expect(
      page.getByRole("alert", { name: "Złożenie jest zablokowane" }).getByText("plik"),
    ).toBeHidden({
      timeout: 60_000,
    });
    await page.getByRole("button", { name: "Złóż raport" }).click();
    await completeSubmitDeclaration(page);
    await expect(page.getByLabel("Miejsce na chip terminu").getByText("Zaległy")).toHaveCount(1);
  });
});