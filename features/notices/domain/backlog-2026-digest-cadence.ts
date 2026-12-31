import { CalendarDate } from "@internationalized/date";

import { warsawCalendarDate } from "@/lib/dates/warsaw";

import { warsawMorningSendGateOpen } from "./reminder-send-rules";

/**
 * Warsaw civil anchor for the M10 every-3-day cadence.
 * First production send window: 2027-01-01 (then 2027-01-04, 07, 10, …).
 */
export const BACKLOG_2026_DIGEST_CADENCE_ANCHOR = new CalendarDate(2027, 1, 1);

/** Fixed period_month on notification_sends rows (2026 reporting year scope). */
export const BACKLOG_2026_DIGEST_PERIOD_MONTH = "2026-12-01";

export function formatWarsawCivilDateIso(now: Date): string {
  const civil = warsawCalendarDate(now);
  const month = String(civil.month).padStart(2, "0");
  const day = String(civil.day).padStart(2, "0");
  return `${civil.year}-${month}-${day}`;
}

export function warsawCivilDaysSinceAnchor(
  civil: CalendarDate,
  anchor: CalendarDate = BACKLOG_2026_DIGEST_CADENCE_ANCHOR,
): number | null {
  if (civil.compare(anchor) < 0) {
    return null;
  }
  let days = 0;
  let cursor = anchor;
  while (cursor.compare(civil) < 0) {
    cursor = cursor.add({ days: 1 });
    days += 1;
  }
  return days;
}

export function isBacklog2026DigestSendDay(
  now: Date,
  anchor: CalendarDate = BACKLOG_2026_DIGEST_CADENCE_ANCHOR,
): boolean {
  const civil = warsawCalendarDate(now);
  const days = warsawCivilDaysSinceAnchor(civil, anchor);
  if (days === null) {
    return false;
  }
  return days % 3 === 0;
}

export function buildBacklog2026DigestDedupeKey(trainerId: string, sendDateIso: string): string {
  return `backlog_2026_digest:${trainerId}:${sendDateIso}`;
}

export function shouldAttemptBacklog2026DigestSend(
  now: Date,
  pendingDedupeKeys: ReadonlySet<string>,
  dedupeKey: string,
): boolean {
  if (!warsawMorningSendGateOpen(now)) {
    return false;
  }
  if (isBacklog2026DigestSendDay(now)) {
    return true;
  }
  return pendingDedupeKeys.has(dedupeKey);
}