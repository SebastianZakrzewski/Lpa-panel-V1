"use client";

import { useMemo } from "react";
import { CalendarDate } from "@internationalized/date";

import {
  highlightedDatesForWorkshops,
  workshopIdsOnCalendarDate,
  type WorkshopCalendarSource,
} from "@/features/report/domain/moje-warsztaty-calendar";
import {
  MOJE_WARSZTATY_CALENDAR_INTRO,
  MOJE_WARSZTATY_CALENDAR_NO_DATES,
} from "@/features/report/domain/report-messages";
import { Calendar } from "@/lib/ui/components/application/date-picker/calendar";
import { parseMonthStart } from "@/lib/dates/warsaw";

type Props = {
  year: number;
  calendarMonthYm: string;
  sources: readonly WorkshopCalendarSource[];
  onSelectWorkshop: (workshopId: string) => void;
};

export function MojeWarsztatyCalendarPanel({
  year,
  calendarMonthYm,
  sources,
  onSelectWorkshop,
}: Props) {
  const highlightedDates = useMemo(
    () => highlightedDatesForWorkshops(sources),
    [sources],
  );

  const focusedMonth = parseMonthStart(`${calendarMonthYm}-01`);
  const defaultFocusedValue = new CalendarDate(
    focusedMonth.year,
    focusedMonth.month,
    1,
  );

  if (highlightedDates.length === 0) {
    return <p role="status">{MOJE_WARSZTATY_CALENDAR_NO_DATES}</p>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-secondary">{MOJE_WARSZTATY_CALENDAR_INTRO}</p>
      <div className="inline-block rounded-lg border border-secondary bg-primary p-4">
        <Calendar
          aria-label={`Kalendarz warsztatów ${year}`}
          defaultFocusedValue={defaultFocusedValue}
          highlightedDates={highlightedDates}
          onChange={(value) => {
            if (!value || Array.isArray(value)) {
              return;
            }
            const ids = workshopIdsOnCalendarDate(sources, value as CalendarDate);
            if (ids[0]) {
              onSelectWorkshop(ids[0]);
            }
          }}
        />
      </div>
    </div>
  );
}