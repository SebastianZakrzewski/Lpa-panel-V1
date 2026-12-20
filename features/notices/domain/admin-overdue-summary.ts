import { compareCalendarMonth, parseMonthStart } from "@/lib/dates/warsaw";

import type { M8MissingTrainer } from "@/lib/mail/templates/m8-admin-summary";

import {
  buildDedupeKey,
  previousObligationMonthStart,
  warsawCivilDayOfMonth,
  warsawAdminSummaryGateOpen,
} from "./reminder-send-rules";

export type TrainerPoolRow = {
  trainerId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  firstReportingMonth: string;
  finalReportingMonth: string | null;
};

export type AdminOverdueSummaryAggregate = {
  periodMonth: string;
  submittedCount: number;
  totalCount: number;
  missingTrainers: M8MissingTrainer[];
};

export function buildAdminOverdueSummaryDedupeKey(
  adminUserId: string,
  periodMonth: string,
): string {
  return buildDedupeKey("admin_overdue_summary", adminUserId, periodMonth);
}

export function coversReportingMonth(
  firstReportingMonth: string,
  finalReportingMonth: string | null,
  periodMonth: string,
): boolean {
  const period = parseMonthStart(periodMonth);
  const first = parseMonthStart(firstReportingMonth);
  if (compareCalendarMonth(period, first) < 0) {
    return false;
  }
  if (finalReportingMonth != null) {
    const last = parseMonthStart(finalReportingMonth);
    if (compareCalendarMonth(period, last) > 0) {
      return false;
    }
  }
  return true;
}

export function buildAdminOverdueSummaryAggregate(
  periodMonth: string,
  pool: readonly TrainerPoolRow[],
  submittedTrainerIds: ReadonlySet<string>,
): AdminOverdueSummaryAggregate {
  const eligible = pool.filter((row) =>
    coversReportingMonth(row.firstReportingMonth, row.finalReportingMonth, periodMonth),
  );

  const missingTrainers: M8MissingTrainer[] = [];
  let submittedCount = 0;

  for (const row of eligible) {
    if (submittedTrainerIds.has(row.trainerId)) {
      submittedCount += 1;
    } else {
      missingTrainers.push({
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
      });
    }
  }

  return {
    periodMonth,
    submittedCount,
    totalCount: eligible.length,
    missingTrainers,
  };
}

export function shouldRunAdminOverdueSummary(
  now: Date,
  deadlineDay: number,
  reportingStartMonth: string,
  launchAt: Date,
): boolean {
  const day = warsawCivilDayOfMonth(now);
  if (day !== deadlineDay + 1) {
    return false;
  }
  if (!warsawAdminSummaryGateOpen(now)) {
    return false;
  }

  const periodMonth = previousObligationMonthStart(now);
  if (periodMonth < reportingStartMonth) {
    return false;
  }
  if (now < launchAt) {
    return false;
  }

  return true;
}

export function adminSummaryPeriodMonth(now: Date): string {
  return previousObligationMonthStart(now);
}