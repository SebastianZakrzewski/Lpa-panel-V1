import { CalendarDate } from "@internationalized/date";

import { parseMonthStart } from "@/lib/dates/warsaw";

export type WorkshopCalendarSource = {
  id: string;
  deliveryDate: string | null;
  deliveryEndDate: string | null;
};

function parseIsoCalendarDate(iso: string): CalendarDate | null {
  const trimmed = iso.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return null;
  }
  return new CalendarDate(
    Number.parseInt(match[1]!, 10),
    Number.parseInt(match[2]!, 10),
    Number.parseInt(match[3]!, 10),
  );
}

/** Each calendar day covered by a workshop delivery range (inclusive). */
export function expandWorkshopDeliveryDates(
  workshop: WorkshopCalendarSource,
): CalendarDate[] {
  const start = workshop.deliveryDate
    ? parseIsoCalendarDate(workshop.deliveryDate)
    : null;
  if (!start) {
    return [];
  }
  const endRaw =
    workshop.deliveryEndDate?.slice(0, 10) ?? start.toString();
  const end = parseIsoCalendarDate(endRaw) ?? start;
  const dates: CalendarDate[] = [];
  let cursor = start;
  while (cursor.compare(end) <= 0) {
    dates.push(cursor);
    cursor = cursor.add({ days: 1 });
  }
  return dates;
}

export function highlightedDatesForWorkshops(
  workshops: readonly WorkshopCalendarSource[],
): CalendarDate[] {
  const seen = new Set<string>();
  const out: CalendarDate[] = [];
  for (const workshop of workshops) {
    for (const date of expandWorkshopDeliveryDates(workshop)) {
      const key = date.toString();
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      out.push(date);
    }
  }
  return out;
}

export function workshopIdsOnCalendarDate(
  workshops: readonly WorkshopCalendarSource[],
  date: CalendarDate,
): string[] {
  const key = date.toString();
  return workshops
    .filter((row) =>
      expandWorkshopDeliveryDates(row).some((d) => d.toString() === key),
    )
    .map((row) => row.id);
}

export function calendarMonthWithinYear(year: number, monthYm: string): boolean {
  return parseMonthStart(`${monthYm}-01`).year === year;
}