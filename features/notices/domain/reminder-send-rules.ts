import {
  classifyMonths,
  type ClassifyMonthsInput,
  type ClassifyMonthsReportInput,
} from "@/features/report/domain/classify-months";
import {
  formatMonthStart,
  parseMonthStart,
  warsawCalendarDate,
} from "@/lib/dates/warsaw";

import type { ReminderCronKind } from "./notification-kind";

export type ReminderSendCandidate = {
  trainerId: string;
  kind: ReminderCronKind;
  periodMonth: string;
};

export function warsawMorningSendGateOpen(now: Date): boolean {
  const zonedHour = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw",
    hour: "numeric",
    hour12: false,
  }).format(now);
  return Number.parseInt(zonedHour, 10) >= 8;
}

/** M5 morning window: 08:00–11:59 Europe/Warsaw. */
export function warsawDeadlineMorningWindowOpen(now: Date): boolean {
  const zonedHour = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw",
    hour: "numeric",
    hour12: false,
  }).format(now);
  const hour = Number.parseInt(zonedHour, 10);
  return hour >= 8 && hour < 12;
}

export function warsawCivilDayOfMonth(now: Date): number {
  return warsawCalendarDate(now).day;
}

export function previousObligationMonthStart(now: Date): string {
  const civil = warsawCalendarDate(now);
  return formatMonthStart(civil.subtract({ months: 1 }));
}

export function buildDedupeKey(
  kind: ReminderCronKind,
  trainerId: string,
  periodMonth: string,
): string {
  return `${kind}:${trainerId}:${monthQueryParam(periodMonth)}`;
}

/** @deprecated Use buildDedupeKey — kept for tests migrating from legacy triple keys. */
export function claimKey(
  trainerId: string,
  kind: ReminderCronKind,
  periodMonth: string,
): string {
  return buildDedupeKey(kind, trainerId, periodMonth);
}

export function resendIdempotencyKey(
  kind: ReminderCronKind,
  trainerId: string,
  periodMonth: string,
): string {
  return buildDedupeKey(kind, trainerId, periodMonth);
}

export function monthQueryParam(periodMonth: string): string {
  const date = parseMonthStart(periodMonth);
  const month = String(date.month).padStart(2, "0");
  return `${date.year}-${month}`;
}

function isSubmittedForMonth(
  periodMonth: string,
  reports: ClassifyMonthsReportInput[],
): boolean {
  const match = reports.find((report) => report.month === periodMonth);
  return match?.submittedAt != null;
}

function timingForPeriodMonth(
  input: ClassifyMonthsInput,
  periodMonth: string,
): "on_time" | "late" | "backlog" | null {
  const classified = classifyMonths(input);
  return classified.find((row) => row.month === periodMonth)?.timing ?? null;
}

export function buildTrainerSendPlan(
  trainerId: string,
  input: ClassifyMonthsInput,
  pendingDedupeKeys: ReadonlySet<string>,
): ReminderSendCandidate[] {
  if (!input.firstReportingMonth) {
    return [];
  }

  const day = warsawCivilDayOfMonth(input.now);
  const periodMonth = previousObligationMonthStart(input.now);
  if (input.finalReportingMonth != null && periodMonth > input.finalReportingMonth) {
    return [];
  }
  if (periodMonth < input.firstReportingMonth) {
    return [];
  }
  if (isSubmittedForMonth(periodMonth, input.reports)) {
    return [];
  }

  const timing = timingForPeriodMonth(input, periodMonth);
  if (timing === null || timing === "backlog") {
    return [];
  }

  const deadlineDay = input.deadlineDay;
  const out: ReminderSendCandidate[] = [];

  const m4Key = buildDedupeKey("month_reminder", trainerId, periodMonth);
  const canM4First =
    day === 1 && timing === "on_time" && warsawMorningSendGateOpen(input.now);
  const canM4Retry = day === 1 && pendingDedupeKeys.has(m4Key);
  if (canM4First || canM4Retry) {
    out.push({ trainerId, kind: "month_reminder", periodMonth });
  }

  const m5Key = buildDedupeKey("deadline_day", trainerId, periodMonth);
  const canM5First =
    day === deadlineDay &&
    warsawDeadlineMorningWindowOpen(input.now) &&
    !isSubmittedForMonth(periodMonth, input.reports);
  const canM5Retry =
    day === deadlineDay && pendingDedupeKeys.has(m5Key) && warsawDeadlineMorningWindowOpen(input.now);
  if (canM5First || canM5Retry) {
    out.push({ trainerId, kind: "deadline_day", periodMonth });
  }

  const m6Key = buildDedupeKey("late_notice", trainerId, periodMonth);
  const canM6First =
    day === deadlineDay + 1 &&
    timing === "late" &&
    warsawMorningSendGateOpen(input.now);
  const canM6Retry = day === deadlineDay + 1 && pendingDedupeKeys.has(m6Key);
  if (canM6First || canM6Retry) {
    out.push({ trainerId, kind: "late_notice", periodMonth });
  }

  return out;
}