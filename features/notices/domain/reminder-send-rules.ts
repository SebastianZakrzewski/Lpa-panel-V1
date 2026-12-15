import {
  classifyMonths,
  type ClassifyMonthsInput,
} from "@/features/report/domain/classify-months";
import {
  formatMonthStart,
  parseMonthStart,
  warsawCalendarDate,
} from "@/lib/dates/warsaw";

import type { NotificationKind } from "./notification-kind";

export type ReminderSendCandidate = {
  trainerId: string;
  kind: NotificationKind;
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

export function warsawCivilDayOfMonth(now: Date): number {
  return warsawCalendarDate(now).day;
}

export function previousObligationMonthStart(now: Date): string {
  const civil = warsawCalendarDate(now);
  return formatMonthStart(civil.subtract({ months: 1 }));
}

export function claimKey(
  trainerId: string,
  kind: NotificationKind,
  periodMonth: string,
): string {
  return `${trainerId}:${kind}:${periodMonth}`;
}

export function resendIdempotencyKey(
  trainerId: string,
  kind: NotificationKind,
  periodMonth: string,
): string {
  return `${trainerId}:${kind}:${periodMonth}`;
}

export function monthQueryParam(periodMonth: string): string {
  const date = parseMonthStart(periodMonth);
  const month = String(date.month).padStart(2, "0");
  return `${date.year}-${month}`;
}

export function buildTrainerSendPlan(
  trainerId: string,
  input: ClassifyMonthsInput,
  pendingClaimKeys: ReadonlySet<string>,
): ReminderSendCandidate[] {
  const day = warsawCivilDayOfMonth(input.now);
  const periodMonth = previousObligationMonthStart(input.now);
  const classified = classifyMonths(input);
  const timing = classified.find((row) => row.month === periodMonth)?.timing ?? null;

  const out: ReminderSendCandidate[] = [];

  const reminderKey = claimKey(trainerId, "month_reminder", periodMonth);
  const canReminder =
    timing !== null &&
    timing !== "backlog" &&
    (day === 1 || pendingClaimKeys.has(reminderKey));
  if (canReminder) {
    out.push({ trainerId, kind: "month_reminder", periodMonth });
  }

  const lateKey = claimKey(trainerId, "late_notice", periodMonth);
  const canLate =
    timing === "late" && (day === 6 || pendingClaimKeys.has(lateKey));
  if (canLate) {
    out.push({ trainerId, kind: "late_notice", periodMonth });
  }

  return out;
}