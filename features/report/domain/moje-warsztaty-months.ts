import { CalendarDate } from "@internationalized/date";

import {
  STAGE_OPEN_CHIP,
  STAGE_SUBMITTED_CHIP,
  MOJE_WARSZTATY_TILE_STATUS_TODO,
  MOJE_WARSZTATY_TILE_STATUS_ZERO,
} from "@/features/report/domain/report-messages";
import {
  formatMonthStart,
  parseMonthStart,
  warsawCalendarDate,
} from "@/lib/dates/warsaw";

export type ReportStage = "missing" | "open" | "submitted";

export function reportStageFromStatus(status: string | undefined): ReportStage {
  if (status === "submitted") {
    return "submitted";
  }
  if (status === "open") {
    return "open";
  }
  return "missing";
}

export function listStatusChipLabel(stage: ReportStage): string {
  return stage === "submitted" ? STAGE_SUBMITTED_CHIP : STAGE_OPEN_CHIP;
}

export function monthTileChipLabel(
  stage: ReportStage,
  reportKind: string | null | undefined,
): string {
  if (stage === "missing") {
    return MOJE_WARSZTATY_TILE_STATUS_TODO;
  }
  if (stage === "open") {
    return STAGE_OPEN_CHIP;
  }
  if (reportKind === "zero") {
    return MOJE_WARSZTATY_TILE_STATUS_ZERO;
  }
  return STAGE_SUBMITTED_CHIP;
}

export function isFutureCalendarMonth(monthIso: string, now: Date): boolean {
  const current = warsawCalendarDate(now);
  const month = parseMonthStart(monthIso);
  if (month.year > current.year) {
    return true;
  }
  if (month.year < current.year) {
    return false;
  }
  return month.month > current.month;
}

export function calendarMonthIso(year: number, month: number): string {
  return formatMonthStart(new CalendarDate(year, month, 1));
}

export function listCalendarMonthsInYear(year: number): string[] {
  return Array.from({ length: 12 }, (_, index) =>
    calendarMonthIso(year, index + 1),
  );
}

export function isMonthOpenForWorkshopAdd(
  monthIso: string,
  obligationMonths: ReadonlySet<string>,
  reportByMonth: ReadonlyMap<string, { status?: string }>,
  now: Date,
): boolean {
  if (isFutureCalendarMonth(monthIso, now)) {
    return false;
  }
  if (!obligationMonths.has(monthIso)) {
    return false;
  }
  const stage = reportStageFromStatus(reportByMonth.get(monthIso)?.status);
  return stage === "missing" || stage === "open";
}

export function listOpenMonthsForPicker(
  obligationMonthIsos: readonly string[],
  reportByMonth: ReadonlyMap<string, { status?: string }>,
  now: Date,
): string[] {
  const obligationSet = new Set(obligationMonthIsos);
  return obligationMonthIsos
    .filter((monthIso) =>
      isMonthOpenForWorkshopAdd(monthIso, obligationSet, reportByMonth, now),
    )
    .sort((left, right) => right.localeCompare(left));
}

export function defaultSelectedMonthInYear(
  year: number,
  obligationMonthsInYear: readonly string[],
  preferredTile: string | null,
  now: Date,
): string | null {
  if (preferredTile && preferredTile.startsWith(`${year}-`)) {
    return preferredTile;
  }
  const nonFuture = obligationMonthsInYear
    .filter((monthIso) => !isFutureCalendarMonth(monthIso, now))
    .sort((left, right) => right.localeCompare(left));
  if (nonFuture.length > 0) {
    return nonFuture[0] ?? null;
  }
  const calendar = listCalendarMonthsInYear(year);
  return calendar.find((monthIso) => !isFutureCalendarMonth(monthIso, now)) ?? calendar[0] ?? null;
}

export function yearOptionsFromObligationAndWorkshops(
  obligationMonths: readonly string[],
  workshopReportMonths: readonly string[],
  currentYear: number,
): number[] {
  const years = new Set<number>();
  for (const monthIso of [...obligationMonths, ...workshopReportMonths]) {
    years.add(parseMonthStart(monthIso).year);
  }
  if (years.size === 0) {
    years.add(currentYear);
  }
  return [...years].sort((left, right) => right - left);
}

function polishPlural(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  if (count === 1) {
    return one;
  }
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return few;
  }
  return many;
}

export function formatWorkshopChildrenTileSummary(
  workshopCount: number,
  childrenSum: number,
): string | null {
  if (workshopCount <= 0) {
    return null;
  }
  const workshops = polishPlural(
    workshopCount,
    "1 warsztat",
    `${workshopCount} warsztaty`,
    `${workshopCount} warsztatów`,
  );
  const children = polishPlural(
    childrenSum,
    "1 dziecko",
    `${childrenSum} dzieci`,
    `${childrenSum} dzieci`,
  );
  return `${workshops} · ${children}`;
}