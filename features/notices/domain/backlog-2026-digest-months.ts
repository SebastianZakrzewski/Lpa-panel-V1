import { CalendarDate } from "@internationalized/date";

import {
  formatMonthStart,
  maxCalendarMonth,
  parseMonthStart,
} from "@/lib/dates/warsaw";

const REPORTING_FLOOR = new CalendarDate(2026, 1, 1);
const REPORTING_YEAR_END = new CalendarDate(2026, 12, 1);

export type Backlog2026DigestReportRow = {
  month: string;
  submittedAt: Date | null;
};

function addMonths(month: CalendarDate, count: number): CalendarDate {
  return month.add({ months: count });
}

function listMonthsInclusive(start: CalendarDate, end: CalendarDate): CalendarDate[] {
  if (start.compare(end) > 0) {
    return [];
  }
  const months: CalendarDate[] = [];
  let cursor = start;
  while (cursor.compare(end) <= 0) {
    months.push(cursor);
    cursor = addMonths(cursor, 1);
  }
  return months;
}

function backlogMonthsBeforeFirstReporting(
  firstReporting: CalendarDate,
  reportingStart: CalendarDate,
  ceiling: CalendarDate,
): CalendarDate[] {
  if (firstReporting.year !== 2026) {
    return [];
  }
  const backlogStart = maxCalendarMonth(reportingStart, REPORTING_FLOOR);
  const lastBacklog = addMonths(firstReporting, -1);
  const cappedEnd = lastBacklog.compare(ceiling) <= 0 ? lastBacklog : ceiling;
  if (backlogStart.compare(cappedEnd) > 0) {
    return [];
  }
  return listMonthsInclusive(backlogStart, cappedEnd);
}

function isSubmittedMonth(monthIso: string, reports: Backlog2026DigestReportRow[]): boolean {
  const match = reports.find((row) => row.month === monthIso);
  return match?.submittedAt != null;
}

function listBacklog2026ObligationMonthIsos(input: {
  firstReportingMonth: string;
  finalReportingMonth: string | null;
  reportingStartMonth: string;
}): string[] {
  const firstReporting = parseMonthStart(input.firstReportingMonth);
  const reportingStart = parseMonthStart(input.reportingStartMonth);
  const floor = maxCalendarMonth(reportingStart, REPORTING_FLOOR);

  let ceiling = REPORTING_YEAR_END;
  if (input.finalReportingMonth) {
    const finalMonth = parseMonthStart(input.finalReportingMonth);
    ceiling = finalMonth.compare(REPORTING_YEAR_END) <= 0 ? finalMonth : REPORTING_YEAR_END;
  }

  if (floor.compare(ceiling) > 0) {
    return [];
  }

  const ordinaryStart = maxCalendarMonth(
    maxCalendarMonth(firstReporting, reportingStart),
    REPORTING_FLOOR,
  );
  const ordinary =
    ordinaryStart.compare(ceiling) <= 0
      ? listMonthsInclusive(ordinaryStart, ceiling)
      : [];

  const backlog = backlogMonthsBeforeFirstReporting(firstReporting, reportingStart, ceiling);

  const byMonth = new Map<string, CalendarDate>();
  for (const month of [...backlog, ...ordinary]) {
    if (month.year !== 2026) {
      continue;
    }
    byMonth.set(formatMonthStart(month), month);
  }

  return [...byMonth.keys()].sort((left, right) => left.localeCompare(right));
}

/**
 * All 2026 obligation months for M10/M11 (submitted or not).
 */
export function listBacklog2026DigestObligationMonths(input: {
  firstReportingMonth: string;
  finalReportingMonth: string | null;
  reportingStartMonth: string;
}): string[] {
  return listBacklog2026ObligationMonthIsos(input);
}

/**
 * Missing 2026 months for the M10 digest — aligned with panel backlog + obligation window.
 */
export function listBacklog2026DigestMissingMonths(input: {
  firstReportingMonth: string;
  finalReportingMonth: string | null;
  reportingStartMonth: string;
  reports: Backlog2026DigestReportRow[];
}): string[] {
  const obligation = listBacklog2026ObligationMonthIsos(input);

  return obligation
    .filter((monthIso) => !isSubmittedMonth(monthIso, input.reports))
    .sort((left, right) => left.localeCompare(right));
}
