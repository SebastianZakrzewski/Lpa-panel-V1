import { CalendarDate } from "@internationalized/date";

import {
  compareCalendarMonth,
  formatMonthStart,
  maxCalendarMonth,
  parseMonthStart,
  warsawCalendarDate,
} from "@/lib/dates/warsaw";

export type MonthTiming = "on_time" | "late" | "backlog";

export type ClassifyMonthsReportInput = {
  month: string;
  submittedAt: Date | null;
};

export type ClassifyMonthsInput = {
  firstReportingMonth: string | null;
  finalReportingMonth?: string | null;
  reportingStartMonth: string;
  deadlineDay: number;
  now: Date;
  reports: ClassifyMonthsReportInput[];
};

export type ClassifiedMonth = {
  month: string;
  timing: MonthTiming;
};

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

function backlogMonths(
  firstReporting: CalendarDate,
  reportingStart: CalendarDate,
): CalendarDate[] {
  if (firstReporting.year !== 2026) {
    return [];
  }
  const backlogStart = maxCalendarMonth(reportingStart, REPORTING_FLOOR);
  const lastBacklog = addMonths(firstReporting, -1);
  return listMonthsInclusive(backlogStart, lastBacklog);
}

function ordinaryWindowStart(
  firstReporting: CalendarDate,
  reportingStart: CalendarDate,
): CalendarDate {
  return maxCalendarMonth(maxCalendarMonth(firstReporting, reportingStart), REPORTING_FLOOR);
}

function isBacklogMonth(
  month: CalendarDate,
  firstReporting: CalendarDate,
  reportingStart: CalendarDate,
): boolean {
  return backlogMonths(firstReporting, reportingStart).some(
    (candidate) => candidate.compare(month) === 0,
  );
}

function timingForOrdinaryMonth(
  reportMonth: CalendarDate,
  instant: Date,
  deadlineDay: number,
): Exclude<MonthTiming, "backlog"> {
  const civil = warsawCalendarDate(instant);
  const nextMonth = addMonths(reportMonth, 1);
  const lateStart = nextMonth.set({ day: deadlineDay + 1 });
  if (civil.compare(lateStart) >= 0) {
    return "late";
  }
  return "on_time";
}

function submittedAtForMonth(
  monthIso: string,
  reports: ClassifyMonthsReportInput[],
): Date | null {
  const match = reports.find((report) => report.month === monthIso);
  return match?.submittedAt ?? null;
}

/**
 * Single month classifier for obligation window and timing (AD-62–AD-65).
 */
export function classifyMonths(input: ClassifyMonthsInput): ClassifiedMonth[] {
  void input.finalReportingMonth;

  if (!input.firstReportingMonth) {
    return [];
  }

  const firstReporting = parseMonthStart(input.firstReportingMonth);
  const reportingStart = parseMonthStart(input.reportingStartMonth);
  const currentMonth = warsawCalendarDate(input.now);

  const end = currentMonth;
  if (compareCalendarMonth(ordinaryWindowStart(firstReporting, reportingStart), end) > 0) {
    return [];
  }

  const backlog = backlogMonths(firstReporting, reportingStart);
  const ordinaryStart = ordinaryWindowStart(firstReporting, reportingStart);
  const ordinary = listMonthsInclusive(ordinaryStart, end);

  const byMonth = new Map<string, CalendarDate>();
  for (const month of [...backlog, ...ordinary]) {
    byMonth.set(formatMonthStart(month), month);
  }

  const sorted = [...byMonth.entries()].sort(([left], [right]) => right.localeCompare(left));

  return sorted.map(([monthIso, monthDate]) => {
    if (isBacklogMonth(monthDate, firstReporting, reportingStart)) {
      return { month: monthIso, timing: "backlog" as const };
    }
    const submittedAt = submittedAtForMonth(monthIso, input.reports);
    const instant = submittedAt ?? input.now;
    const timing = timingForOrdinaryMonth(monthDate, instant, input.deadlineDay);
    return { month: monthIso, timing };
  });
}