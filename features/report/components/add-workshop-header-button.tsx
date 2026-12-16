"use client";

import { useState } from "react";

import { MonthPickerDialog, buildPickerMonthsForYear } from "@/features/report/components/month-picker-dialog";
import {
  ADD_WORKSHOP_LABEL,
  NO_OPEN_MONTH_FOR_ADD_WORKSHOP_HELPER,
} from "@/features/report/domain/report-messages";
import {
  buildMonthEditorHref,
  type MonthEditorReturnTo,
} from "@/features/report/domain/moje-warsztaty-routing";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { primaryActionPillClassName } from "@/lib/ui/focus-ring";

type Props = {
  year: number;
  openMonths: readonly string[];
  reportByMonth: ReadonlyMap<string, { status?: string; kind?: string | null }>;
  facilityId?: string;
  /** When true, always open SCR-22 even if only one open month exists (Moje warsztaty entry). */
  requireMonthPicker?: boolean;
  returnTo?: MonthEditorReturnTo;
};

export function AddWorkshopHeaderButton({
  year,
  openMonths,
  reportByMonth,
  facilityId,
  requireMonthPicker = false,
  returnTo,
}: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerMonths = buildPickerMonthsForYear(year, openMonths, reportByMonth);
  const defaultOpen = openMonths[0] ?? null;

  if (openMonths.length === 0) {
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

  if (!requireMonthPicker && openMonths.length === 1 && defaultOpen) {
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
    <div className="w-full lg:w-auto">
      <Button
        type="button"
        onClick={() => setPickerOpen(true)}
        className={cx(primaryActionPillClassName, "w-full sm:w-auto")}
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
    </div>
  );
}