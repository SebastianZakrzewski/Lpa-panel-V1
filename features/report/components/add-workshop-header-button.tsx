"use client";

import { useState } from "react";

import {
  MonthPickerDialog,
  buildPickerMonthsForYear,
} from "@/features/report/components/month-picker-dialog";
import {
  ADD_WORKSHOP_LABEL,
  NO_OPEN_MONTH_FOR_ADD_WORKSHOP_HELPER,
} from "@/features/report/domain/report-messages";
import {
  buildMonthEditorHref,
  type MonthEditorReturnTo,
} from "@/features/report/domain/moje-warsztaty-routing";
import { Button } from "@/components/base/buttons/button";
import { primaryActionPillClassName } from "@/lib/ui/focus-ring";

type Props = {
  year: number;
  openMonths: readonly string[];
  reportByMonth: ReadonlyMap<string, { status?: string; kind?: string | null }>;
  facilityId?: string;
  returnTo?: MonthEditorReturnTo;
};

export function AddWorkshopHeaderButton({
  year,
  openMonths,
  reportByMonth,
  facilityId,
  returnTo,
}: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerMonths = buildPickerMonthsForYear(year, openMonths, reportByMonth);
  const defaultOpen = openMonths[0] ?? null;

  if (openMonths.length === 0 || !defaultOpen) {
    return (
      <div className="flex w-full flex-col items-stretch gap-2 lg:w-auto lg:min-w-[12rem]">
        <Button
          isDisabled
          aria-disabled="true"
          className={primaryActionPillClassName}
          data-testid="add-workshop-disabled-pill"
        >
          {`+ ${ADD_WORKSHOP_LABEL}`}
        </Button>
        <p className="text-sm text-secondary">{NO_OPEN_MONTH_FOR_ADD_WORKSHOP_HELPER}</p>
      </div>
    );
  }

  if (openMonths.length === 1) {
    return (
      <Button
        href={buildMonthEditorHref(defaultOpen.slice(0, 7), {
          newWorkshop: true,
          facilityId,
          returnTo,
        })}
        className={primaryActionPillClassName}
      >
        {`+ ${ADD_WORKSHOP_LABEL}`}
      </Button>
    );
  }

  return (
    <>
      <Button
        type="button"
        onClick={() => setPickerOpen(true)}
        className={primaryActionPillClassName}
        data-testid="add-workshop-open-picker"
      >
        {`+ ${ADD_WORKSHOP_LABEL}`}
      </Button>
      <MonthPickerDialog
        isOpen={pickerOpen}
        onOpenChange={setPickerOpen}
        year={year}
        months={pickerMonths}
        initialMonthIso={defaultOpen}
        facilityId={facilityId}
        returnTo={returnTo}
      />
    </>
  );
}