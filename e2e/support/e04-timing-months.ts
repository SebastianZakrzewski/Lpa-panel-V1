import { classifyMonths, type MonthTiming } from "@/features/report/domain/classify-months";
import { warsawCalendarDate } from "@/lib/dates/warsaw";

import { E2E_FIRST_REPORTING_MONTH } from "../../tests/support/fixtures";

/** Matches seed / createTrainerFixture app_config. */
const REPORTING_START_MONTH = "2026-01-01";
const REPORTING_DEADLINE_DAY = 5;

export type E2eTimingMonthQueries = {
  onTimeMonthQuery: string;
  lateMonthQuery: string;
};

function monthQueryFromWarsawCalendar(date: ReturnType<typeof warsawCalendarDate>): string {
  const month = String(date.month).padStart(2, "0");
  return `${date.year}-${month}`;
}

/** Current Warsaw month (on_time) and two months earlier (late) for E04.2 lateness specs. */
export function resolveE2eTimingMonthQueries(): E2eTimingMonthQueries {
  const now = new Date();
  const current = warsawCalendarDate(now);
  const late = current.subtract({ months: 2 });
  return {
    onTimeMonthQuery: monthQueryFromWarsawCalendar(current),
    lateMonthQuery: monthQueryFromWarsawCalendar(late),
  };
}

function monthIsoFromQuery(monthQuery: string): string {
  return `${monthQuery}-01`;
}

/** Uses the same domain classifier as the app server with real `now`. */
export function classifyMonthTimingForE2e(monthQuery: string): MonthTiming {
  const classified = classifyMonths({
    firstReportingMonth: E2E_FIRST_REPORTING_MONTH,
    reportingStartMonth: REPORTING_START_MONTH,
    deadlineDay: REPORTING_DEADLINE_DAY,
    now: new Date(),
    reports: [],
  });
  const monthIso = monthIsoFromQuery(monthQuery);
  const entry = classified.find((row) => row.month === monthIso);
  if (!entry) {
    throw new Error(
      `classifyMonths has no entry for ${monthIso}; window may not include this month yet`,
    );
  }
  return entry.timing;
}

export function assertE2eMonthTiming(monthQuery: string, expected: MonthTiming): void {
  const actual = classifyMonthTimingForE2e(monthQuery);
  if (actual !== expected) {
    throw new Error(`expected timing "${expected}" for month ${monthQuery}, got "${actual}"`);
  }
}