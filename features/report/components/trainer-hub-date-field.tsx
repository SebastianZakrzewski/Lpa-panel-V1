"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "@untitledui/icons";
import { Button, Dialog, DialogTrigger, Popover } from "react-aria-components";

import { TRAINER_HUB_DROPDOWN_PANEL_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

const WEEKDAYS = ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"];

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function parseIso(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function toIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function TrainerHubDateField({ label, value, onChange }: Props) {
  const labelId = useId();
  const valueId = useId();
  const selected = parseIso(value);
  const [open, setOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => selected ?? new Date());

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric" }).format(
        new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1),
      ),
    [visibleMonth],
  );

  const cells = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leading = Array.from({ length: firstWeekday }, () => null);
    const days = Array.from({ length: daysInMonth }, (_, index) => index + 1);
    return [...leading, ...days];
  }, [visibleMonth]);

  function choose(day: number) {
    onChange(toIso(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day)));
    setOpen(false);
  }

  return (
    <div className="w-full">
      <span id={labelId} className="mb-1.5 block text-sm font-medium text-secondary">
        {label}
      </span>
      <DialogTrigger
        isOpen={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) {
            setVisibleMonth(selected ?? new Date());
          }
        }}
      >
        <Button
          aria-labelledby={`${labelId} ${valueId}`}
          className={cx(
            focusRingClassName,
            "flex h-9 w-full items-center justify-between gap-2 rounded-lg bg-[#f7f7f7] px-3 text-left text-[13px] font-medium shadow-none",
            selected ? "text-primary" : "text-tertiary",
          )}
        >
          <span id={valueId} className="truncate">
            {selected ? selected.toLocaleDateString("pl-PL") : "Wybierz datę"}
          </span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-fg-quaternary" />
        </Button>
        <Popover
          placement="bottom start"
          offset={6}
          className={({ isEntering, isExiting }) =>
            cx(
              TRAINER_HUB_DROPDOWN_PANEL_CLASS,
              "w-72 p-3",
              isEntering && "animate-in fade-in duration-150 ease-out",
              isExiting && "animate-out fade-out duration-100 ease-in",
            )
          }
        >
          <Dialog aria-label={label} className="outline-hidden">
            <div className="mb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                className={cx(
                  focusRingClassName,
                  "inline-flex size-7 items-center justify-center rounded-lg text-fg-quaternary hover:bg-[#f7f7f7]",
                )}
                aria-label="Poprzedni miesiąc"
                onClick={() =>
                  setVisibleMonth(
                    (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
                  )
                }
              >
                <ChevronLeft className="size-4" />
              </button>
              <p className="text-[13px] font-medium text-primary capitalize">{monthLabel}</p>
              <button
                type="button"
                className={cx(
                  focusRingClassName,
                  "inline-flex size-7 items-center justify-center rounded-lg text-fg-quaternary hover:bg-[#f7f7f7]",
                )}
                aria-label="Następny miesiąc"
                onClick={() =>
                  setVisibleMonth(
                    (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
                  )
                }
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[12px] text-tertiary">
              {WEEKDAYS.map((day) => (
                <span key={day} className="py-1">
                  {day}
                </span>
              ))}
              {cells.map((day, index) =>
                day === null ? (
                  <span key={`empty-${index}`} />
                ) : (
                  <button
                    key={day}
                    type="button"
                    className={cx(
                      "h-8 rounded-lg text-[13px] text-primary hover:bg-[#f7f7f7]",
                      selected &&
                        selected.getFullYear() === visibleMonth.getFullYear() &&
                        selected.getMonth() === visibleMonth.getMonth() &&
                        selected.getDate() === day &&
                        "bg-[#f7f7f7] font-medium",
                    )}
                    onClick={() => choose(day)}
                  >
                    {day}
                  </button>
                ),
              )}
            </div>
          </Dialog>
        </Popover>
      </DialogTrigger>
    </div>
  );
}
