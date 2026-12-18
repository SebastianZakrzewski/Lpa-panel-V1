"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown } from "@untitledui/icons";
import { Button, Dialog, DialogTrigger, Popover } from "react-aria-components";

import {
  TRAINER_HUB_DROPDOWN_PANEL_CLASS,
  TRAINER_HUB_FILTER_LABEL_CLASS,
  TRAINER_HUB_FILTER_PILL_CLASS,
  TRAINER_HUB_UI_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

export type TrainerHubDropdownOption = {
  value: string;
  label: string;
};

type Props = {
  label: string;
  value: string;
  options: TrainerHubDropdownOption[];
  onChange: (value: string) => void;
  /** Pill sits in a filter row. Field matches the 36 px form bars. */
  variant?: "pill" | "field";
  searchPlaceholder?: string;
  emptyLabel?: string;
  disabled?: boolean;
  hint?: string;
  isInvalid?: boolean;
  name?: string;
  className?: string;
};

export function TrainerHubDropdown({
  label,
  value,
  options,
  onChange,
  variant = "field",
  searchPlaceholder = "Szukaj",
  emptyLabel = "Brak pozycji.",
  disabled = false,
  hint,
  isInvalid = false,
  name,
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const fieldLabelId = useId();
  const fieldValueId = useId();
  const pillLabelId = useId();
  const pillValueId = useId();
  const selected = options.find((option) => option.value === value);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("pl-PL");
    if (needle === "") {
      return options;
    }
    return options.filter((option) => option.label.toLocaleLowerCase("pl-PL").includes(needle));
  }, [options, query]);

  function choose(next: string) {
    onChange(next);
    setOpen(false);
    setQuery("");
  }

  const trigger =
    variant === "pill" ? (
      <Button
        isDisabled={disabled}
        aria-labelledby={`${pillLabelId} ${pillValueId}`}
        className={cx(
          focusRingClassName,
          TRAINER_HUB_FILTER_PILL_CLASS,
          "cursor-pointer gap-1.5 pr-2.5",
          className,
        )}
      >
        <span id={pillLabelId} className="sr-only">
          {label}:{" "}
        </span>
        <span className={TRAINER_HUB_FILTER_LABEL_CLASS} aria-hidden>
          {label}
        </span>
        <span
          id={pillValueId}
          className={cx("max-w-[14rem] truncate font-medium text-primary", TRAINER_HUB_UI_TEXT_CLASS)}
        >
          {selected?.label ?? ""}
        </span>
        <ChevronDown aria-hidden className="size-3.5 shrink-0 text-fg-quaternary" />
      </Button>
    ) : (
      <Button
        isDisabled={disabled}
        aria-labelledby={`${fieldLabelId} ${fieldValueId}`}
        className={cx(
          focusRingClassName,
          "flex h-9 w-full items-center justify-between gap-2 rounded-lg bg-[#f7f7f7] px-3 text-left text-[13px] font-medium text-primary shadow-none",
          disabled && "cursor-not-allowed opacity-50",
          isInvalid && "ring-2 ring-error",
          className,
        )}
      >
        <span id={fieldValueId} className="truncate">
          {selected?.label ?? "Wybierz"}
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-fg-quaternary" />
      </Button>
    );

  return (
    <div className={variant === "field" ? cx("w-full", className) : "inline-flex max-w-full"}>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      {variant === "field" ? (
        <span id={fieldLabelId} className="mb-1.5 block text-sm font-medium text-secondary">
          {label}
        </span>
      ) : null}
      <DialogTrigger
        isOpen={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setQuery("");
          }
        }}
      >
        {trigger}
        <Popover
          placement="bottom start"
          offset={6}
          className={({ isEntering, isExiting }) =>
            cx(
              TRAINER_HUB_DROPDOWN_PANEL_CLASS,
              variant === "field" && "w-[var(--trigger-width)] min-w-[16rem]",
              isEntering && "animate-in fade-in duration-150 ease-out",
              isExiting && "animate-out fade-out duration-100 ease-in",
            )
          }
        >
          <Dialog aria-label={label} className="outline-hidden">
            <div className="border-b border-black/10 px-3">
              <input
                autoFocus
                type="search"
                value={query}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-10 w-full border-0 bg-transparent text-[13px] text-primary outline-none placeholder:text-tertiary"
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <ul className="max-h-60 overflow-y-auto py-1" role="listbox" aria-label={label}>
              {filtered.length === 0 ? (
                <li className="px-3 py-2.5 text-[13px] text-tertiary">{emptyLabel}</li>
              ) : (
                filtered.map((option) => {
                  const isSelected = option.value === value;
                  return (
                    <li key={option.value === "" ? "__empty" : option.value} role="presentation">
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={cx(
                          "flex w-full px-3 py-2 text-left text-[13px] text-primary hover:bg-[#f7f7f7]",
                          isSelected && "bg-[#f7f7f7] font-medium",
                        )}
                        onClick={() => choose(option.value)}
                      >
                        {option.label}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </Dialog>
        </Popover>
      </DialogTrigger>
      {hint ? (
        <p className={cx("mt-1.5 text-sm", isInvalid ? "text-error-primary" : "text-tertiary")}>{hint}</p>
      ) : null}
    </div>
  );
}
