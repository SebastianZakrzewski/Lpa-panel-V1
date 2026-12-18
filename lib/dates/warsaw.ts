import {
  CalendarDate,
  Time,
  fromDate,
  toCalendarDate,
  toCalendarDateTime,
  toZoned,
} from "@internationalized/date";

export const WARSAW_TIME_ZONE = "Europe/Warsaw";

export function parseMonthStart(iso: string): CalendarDate {
  const [y, m] = iso.slice(0, 10).split("-").map((part) => Number.parseInt(part, 10));
  return new CalendarDate(y, m, 1);
}

export function formatMonthStart(date: CalendarDate): string {
  const month = String(date.month).padStart(2, "0");
  return `${date.year}-${month}-01`;
}

export function warsawCalendarDate(instant: Date): CalendarDate {
  return toCalendarDate(fromDate(instant, WARSAW_TIME_ZONE));
}

export function warsawInstant(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
): Date {
  const dateTime = toCalendarDateTime(
    new CalendarDate(year, month, day),
    new Time(hour, minute, second),
  );
  return toZoned(dateTime, WARSAW_TIME_ZONE).toDate();
}

export function compareCalendarMonth(a: CalendarDate, b: CalendarDate): number {
  return a.compare(b);
}

export function maxCalendarMonth(a: CalendarDate, b: CalendarDate): CalendarDate {
  return a.compare(b) >= 0 ? a : b;
}

/** Polish medium date in Europe/Warsaw — stable for SSR and CSR. */
export function formatPolishMediumDate(iso: string): string {
  return new Intl.DateTimeFormat("pl-PL", {
    dateStyle: "medium",
    timeZone: WARSAW_TIME_ZONE,
  }).format(new Date(iso));
}