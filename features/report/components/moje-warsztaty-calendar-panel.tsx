"use client";

import { useMemo } from "react";
import { CalendarDate } from "@internationalized/date";
import { I18nProvider } from "react-aria";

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

/** W6 — Polish workshop calendar chrome. */
export const WORKSHOP_CALENDAR_LOCALE = "pl-PL";
export const WORKSHOP_CALENDAR_FIRST_DAY_OF_WEEK = "mon" as const;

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
    return (
      <p className="text-md text-secondary" role="status">
        {MOJE_WARSZTATY_CALENDAR_NO_DATES}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-prose text-sm text-secondary">{MOJE_WARSZTATY_CALENDAR_INTRO}</p>
      <div className="flex justify-start overflow-x-auto pb-1">
        <div className="rounded-lg border border-secondary bg-secondary/40 p-4">
          <I18nProvider locale={WORKSHOP_CALENDAR_LOCALE}>
            <Calendar
              aria-label={`Kalendarz warsztatów ${year}`}
              firstDayOfWeek={WORKSHOP_CALENDAR_FIRST_DAY_OF_WEEK}
              showDateToolbar={false}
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
          </I18nProvider>
        </div>
      </div>
    </div>
  );
}