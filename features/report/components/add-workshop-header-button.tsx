"use client";

import {
  ADD_WORKSHOP_LABEL,
  NO_OPEN_MONTH_FOR_ADD_WORKSHOP_HELPER,
} from "@/features/report/domain/report-messages";
import {
  buildMonthEditorHref,
  type MonthEditorReturnTo,
} from "@/features/report/domain/moje-warsztaty-routing";
import { Button } from "@/components/base/buttons/button";
import { focusRingClassName, primaryActionPillClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

const addWorkshopPillClassName = cx(focusRingClassName, primaryActionPillClassName);

/** Temporary: old yellow primary pill in filter rows; use hub secondary actions instead. */
const SHOW_ADD_WORKSHOP_HEADER_BUTTON = false;

type Props = {
  openMonths: readonly string[];
  facilityId?: string;
  returnTo?: MonthEditorReturnTo;
};

export function AddWorkshopHeaderButton({
  openMonths,
  facilityId,
  returnTo,
}: Props) {
  if (!SHOW_ADD_WORKSHOP_HEADER_BUTTON) {
    return null;
  }

  const defaultOpen = openMonths[0] ?? null;

  if (openMonths.length === 0 || !defaultOpen) {
    return (
      <div className="flex w-full flex-col items-stretch gap-2 lg:w-auto lg:min-w-[12rem]">
        <Button
          isDisabled
          aria-disabled="true"
          className={addWorkshopPillClassName}
          data-testid="add-workshop-disabled-pill"
        >
          {`+ ${ADD_WORKSHOP_LABEL}`}
        </Button>
        <p className="text-sm text-secondary">{NO_OPEN_MONTH_FOR_ADD_WORKSHOP_HELPER}</p>
      </div>
    );
  }

  return (
    <Button
      href={buildMonthEditorHref(defaultOpen.slice(0, 7), {
        newWorkshop: true,
        facilityId,
        returnTo,
      })}
      className={addWorkshopPillClassName}
    >
      {`+ ${ADD_WORKSHOP_LABEL}`}
    </Button>
  );
}