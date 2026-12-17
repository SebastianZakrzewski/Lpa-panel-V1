"use client";

import { useId } from "react";
import { SearchLg } from "@untitledui/icons";

import { TrainerHubDropdown } from "@/features/report/components/trainer-hub-dropdown";
import {
  TRAINER_HUB_FILTER_INNER_INPUT_CLASS,
  TRAINER_HUB_FILTER_PILL_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type FilterSelectOption = {
  value: string;
  label: string;
};

type TrainerHubFilterSelectProps = {
  label: string;
  value: string;
  options: FilterSelectOption[];
  onChange: (value: string) => void;
  name?: string;
  className?: string;
};

export function TrainerHubFilterSelect({
  label,
  value,
  options,
  onChange,
  name,
  className,
}: TrainerHubFilterSelectProps) {
  return (
    <TrainerHubDropdown
      variant="pill"
      label={label}
      name={name}
      value={value}
      options={options}
      onChange={onChange}
      searchPlaceholder={label}
      className={className}
    />
  );
}

type TrainerHubFilterSearchProps = {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  name?: string;
  className?: string;
};

export function TrainerHubFilterSearch({
  label,
  value,
  placeholder,
  onChange,
  name = "q",
  className,
}: TrainerHubFilterSearchProps) {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className={cx(
        focusRingClassName,
        TRAINER_HUB_FILTER_PILL_CLASS,
        "min-w-[12rem] flex-1 gap-2 sm:max-w-sm sm:flex-none",
        className,
      )}
    >
      <SearchLg aria-hidden className="size-3.5 shrink-0 text-fg-quaternary" />
      <span className="sr-only">{label}</span>
      <input
        id={id}
        type="search"
        name={name}
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        className={TRAINER_HUB_FILTER_INNER_INPUT_CLASS}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
