import type { Page } from "@playwright/test";

import {
  callChooseZeroMonthlyReport,
} from "@/features/report/repositories/monthly-reports-repository";
import { callSubmitMonthlyReport } from "@/features/report/repositories/workshops-repository";

import {
  createTrainerFixture,
  setTrainerFirstReportingMonth,
  TRAINER_PASSWORD,
  type TrainerFixture,
} from "../../tests/support/fixtures";

import {
  ensureScreenshotAdmin,
  ensureScreenshotTrainerWithReports,
  loginWithPassword,
  e07ScreenshotTargets,
} from "./e07-screenshot-setup";

/** CI artifact root (see quality-gates e2e job); not committed. */
export const E08_12_SCREENSHOT_ROOT = ".screenshot-e08-12";

export type E0812ScreenshotContext = {
  draftMonth: string;
  pickerMonth: string;
  submittedMonth: string;
  facilityId: string;
};

export async function ensureE0812ScreenshotContext(): Promise<E0812ScreenshotContext> {
  const base = await ensureScreenshotTrainerWithReports();
  return {
    draftMonth: base.draftMonth,
    pickerMonth: "2026-05",
    submittedMonth: base.submittedMonth,
    facilityId: base.facilityId,
  };
}

export async function ensureE0812Admin(): Promise<void> {
  await ensureScreenshotAdmin();
}

export async function loginE0812Trainer(page: Page): Promise<void> {
  await loginWithPassword(page, e07ScreenshotTargets.trainerEmail);
}

export async function loginE0812Admin(page: Page): Promise<void> {
  await loginWithPassword(page, e07ScreenshotTargets.adminEmail);
}

/** Trainer with a single obligation month already submitted — header add is disabled (FR-119). */
export async function seedTrainerWithNoOpenMonths(): Promise<TrainerFixture> {
  const trainer = await createTrainerFixture();
  const onlyMonth = "2026-12-01";
  setTrainerFirstReportingMonth(trainer.userId, onlyMonth);

  const chosen = await callChooseZeroMonthlyReport(trainer.client, onlyMonth);
  if (chosen.error) {
    throw new Error(chosen.error.message);
  }
  const row = Array.isArray(chosen.data) ? chosen.data[0] : chosen.data;
  if (!row?.id) {
    throw new Error("seedTrainerWithNoOpenMonths: no report row");
  }
  const submit = await callSubmitMonthlyReport(trainer.client, row.id, row.version, true);
  if (submit.error) {
    throw new Error(submit.error.message);
  }

  return trainer;
}

export { TRAINER_PASSWORD };