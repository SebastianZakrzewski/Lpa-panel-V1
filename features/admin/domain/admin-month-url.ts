import { CalendarDate } from "@internationalized/date";

import {
  formatMonthStart,
  parseMonthStart,
  warsawCalendarDate,
} from "@/lib/dates/warsaw";

const MONTH_PARAM = /^\d{4}-\d{2}$/;

export function parseAdminMonthSearchParam(
  raw: string | undefined,
  now: Date = new Date(),
): string {
  if (raw && MONTH_PARAM.test(raw)) {
  return `${raw}-01`;
  }
  return formatMonthStart(warsawCalendarDate(now));
}

export function formatAdminMonthSearchParam(monthIso: string): string {
  return monthIso.slice(0, 7);
}

/** Months offered in admin month pickers (floor through selected year + three ahead). */
export function listAdminSelectableMonths(
  now: Date = new Date(),
  horizonMonthsAhead = 3,
): string[] {
  const today = warsawCalendarDate(now);
  const end = addMonths(today, horizonMonthsAhead);
  const start =
    REPORTING_FLOOR.compare(today) > 0 ? today : REPORTING_FLOOR;
  const endClamped = end.compare(start) >= 0 ? end : start;
  return listMonthsInclusive(start, endClamped).map(formatMonthStart);
}

const REPORTING_FLOOR = new CalendarDate(2026, 1, 1);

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

/** Matrix columns from January of the selected year through the selected month (floor 2026-01). */
export function listMatrixColumnMonths(selectedMonthIso: string): string[] {
  const selected = parseMonthStart(selectedMonthIso);
  const yearJanuary = new CalendarDate(selected.year, 1, 1);
  const start =
    yearJanuary.compare(REPORTING_FLOOR) >= 0 ? yearJanuary : REPORTING_FLOOR;
  return listMonthsInclusive(start, selected).map(formatMonthStart);
}