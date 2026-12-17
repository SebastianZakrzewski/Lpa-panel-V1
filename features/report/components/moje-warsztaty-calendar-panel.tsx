"use client";

import { useMemo, useState } from "react";
import { CalendarDate } from "@internationalized/date";
import { I18nProvider } from "react-aria-components";

import { CalendarDayWorkshopsDialog } from "@/features/report/components/calendar-day-workshops-dialog";
import {
  highlightedDatesForWorkshops,
  workshopIdsOnCalendarDate,
  type WorkshopCalendarSource,
} from "@/features/report/domain/moje-warsztaty-calendar";
import type { TrainerWorkshopListRowView } from "@/features/report/domain/moje-warsztaty-workshop-list";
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
  listRows: readonly TrainerWorkshopListRowView[];
  onSelectWorkshop: (workshopId: string) => void;
};

function formatCalendarDayLabel(date: CalendarDate): string {
  const iso = date.toString();
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function MojeWarsztatyCalendarPanel({
  year,
  calendarMonthYm,
  sources,
  listRows,
  onSelectWorkshop,
}: Props) {
  const [dayPick, setDayPick] = useState<{
    dateLabel: string;
    workshopIds: string[];
  } | null>(null);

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
          <I18nProvider locale="pl-PL">
            <Calendar
              aria-label={`Kalendarz warsztatów ${year}`}
              defaultFocusedValue={defaultFocusedValue}
              highlightedDates={highlightedDates}
              onChange={(value) => {
                if (!value || Array.isArray(value)) {
                  return;
                }
                const calendarDate = value as CalendarDate;
                const ids = workshopIdsOnCalendarDate(sources, calendarDate);
                if (ids.length === 0) {
                  return;
                }
                if (ids.length === 1) {
                  onSelectWorkshop(ids[0]!);
                  return;
                }
                setDayPick({
                  dateLabel: formatCalendarDayLabel(calendarDate),
                  workshopIds: ids,
                });
              }}
            />
          </I18nProvider>
        </div>
      </div>
      <CalendarDayWorkshopsDialog
        dateLabel={dayPick?.dateLabel ?? null}
        workshopIds={dayPick?.workshopIds ?? []}
        listRows={listRows}
        onOpenChange={(open) => {
          if (!open) {
            setDayPick(null);
          }
        }}
        onSelectWorkshop={onSelectWorkshop}
      />
    </div>
  );
}