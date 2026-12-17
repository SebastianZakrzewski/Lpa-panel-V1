"use client";

import { useMemo, useState } from "react";

import {
  monthTileChipLabel,
  reportStageFromStatus,
} from "@/features/report/domain/moje-warsztaty-months";
import {
  MONTH_PICKER_CONTINUE_LABEL,
  MONTH_PICKER_INTRO,
  MONTH_PICKER_TITLE,
  SUBMIT_DIALOG_CANCEL_LABEL,
} from "@/features/report/domain/report-messages";
import {
  buildMonthEditorHref,
  type MonthEditorReturnTo,
} from "@/features/report/domain/moje-warsztaty-routing";
import { parseMonthStart } from "@/lib/dates/warsaw";
import { Button } from "@/components/base/buttons/button";
import { Dialog, Modal, ModalOverlay } from "@/lib/ui/components/application/modals/modal";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type PickerMonth = {
  monthIso: string;
  shortLabel: string;
  selectable: boolean;
  chipLabel: string;
};

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  year: number;
  months: readonly PickerMonth[];
  initialMonthIso: string | null;
  facilityId?: string;
  returnTo?: MonthEditorReturnTo;
};

function shortMonthLabel(monthIso: string): string {
  const date = parseMonthStart(monthIso);
  const names = [
    "Styczeń",
    "Luty",
    "Marzec",
    "Kwiecień",
    "Maj",
    "Czerwiec",
    "Lipiec",
    "Sierpień",
    "Wrzesień",
    "Październik",
    "Listopad",
    "Grudzień",
  ];
  return names[date.month - 1] ?? String(date.month);
}

export function buildPickerMonthsForYear(
  year: number,
  openMonthIsos: readonly string[],
  reportByMonth: ReadonlyMap<string, { status?: string; kind?: string | null }>,
): PickerMonth[] {
  const openSet = new Set(openMonthIsos);
  return Array.from({ length: 12 }, (_, index) => {
    const monthIso = `${year}-${String(index + 1).padStart(2, "0")}-01`;
    const report = reportByMonth.get(monthIso);
    const stage = reportStageFromStatus(report?.status);
    const selectable = openSet.has(monthIso);
    return {
      monthIso,
      shortLabel: shortMonthLabel(monthIso),
      selectable,
      chipLabel: monthTileChipLabel(stage, report?.kind),
    };
  });
}

export function MonthPickerDialog({
  isOpen,
  onOpenChange,
  year,
  months,
  initialMonthIso,
  facilityId,
  returnTo,
}: Props) {
  const defaultSelection = useMemo(() => {
    if (initialMonthIso && months.some((m) => m.monthIso === initialMonthIso && m.selectable)) {
      return initialMonthIso;
    }
    return months.find((month) => month.selectable)?.monthIso ?? null;
  }, [initialMonthIso, months]);

  const [selected, setSelected] = useState<string | null>(defaultSelection);

  const continueHref =
    selected !== null
      ? buildMonthEditorHref(selected.slice(0, 7), {
          newWorkshop: true,
          facilityId,
          returnTo,
        })
      : "#";

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={(open) => {
        onOpenChange(open);
        if (open) {
          setSelected(defaultSelection);
        }
      }}
    >
      <Modal className="max-w-lg">
        <Dialog
          role="dialog"
          aria-modal="true"
          aria-labelledby="month-picker-title"
          className="p-6"
        >
          <h2 id="month-picker-title" className="text-lg font-semibold text-primary">
            {MONTH_PICKER_TITLE}
          </h2>
          <p className="mt-1 text-sm text-secondary">{MONTH_PICKER_INTRO(year)}</p>
          <div
            className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
            role="group"
            aria-label="Miesiące"
          >
            {months.map((month) => (
              <button
                key={month.monthIso}
                type="button"
                disabled={!month.selectable}
                aria-pressed={selected === month.monthIso}
                className={cx(
                  focusRingClassName,
                  "flex min-h-11 flex-col items-center justify-center rounded-lg border px-2 py-2 text-sm font-semibold",
                  month.selectable
                    ? "border-secondary bg-primary text-primary"
                    : "cursor-not-allowed border-secondary bg-primary text-secondary opacity-40",
                  month.selectable &&
                    selected === month.monthIso &&
                    "border-brand bg-[#FFFDF2] ring-2 ring-inset ring-brand",
                )}
                onClick={() => {
                  if (month.selectable) {
                    setSelected(month.monthIso);
                  }
                }}
              >
                <span>{month.shortLabel}</span>
                <span className="mt-1 text-xs font-medium">{month.chipLabel}</span>
              </button>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              color="secondary"
              className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
              onClick={() => onOpenChange(false)}
            >
              {SUBMIT_DIALOG_CANCEL_LABEL}
            </Button>
            <Button
              href={continueHref}
              isDisabled={selected === null}
              aria-disabled={selected === null}
              className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}
              onClick={(event) => {
                if (selected === null) {
                  event.preventDefault();
                }
              }}
            >
              {MONTH_PICKER_CONTINUE_LABEL}
            </Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}