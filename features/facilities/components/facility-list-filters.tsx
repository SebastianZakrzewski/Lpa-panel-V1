"use client";

import {
  FACILITY_CLEAR_FILTER,
  FACILITY_SEARCH_LABEL,
  FACILITY_SEARCH_PLACEHOLDER,
  FACILITY_VOIVODESHIP_ALL,
  FACILITY_VOIVODESHIP_FILTER_LABEL,
} from "@/features/facilities/domain/facility-messages";
import type { VoivodeshipOption } from "@/features/facilities/repositories/facility-dictionaries-repository";
import {
  TrainerHubFilterSearch,
  TrainerHubFilterSelect,
} from "@/features/report/components/trainer-hub-filter-controls";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type FacilityListFiltersProps = {
  search: string;
  voivodeshipCode: string;
  voivodeships: VoivodeshipOption[];
  onSearchChange: (value: string) => void;
  onVoivodeshipChange: (code: string) => void;
  onClearFilters?: () => void;
  /** When true, omit toolbar clear (e.g. empty-state already offers Wyczyść filtr). */
  hideToolbarClear?: boolean;
};

export function FacilityListFilters({
  search,
  voivodeshipCode,
  voivodeships,
  onSearchChange,
  onVoivodeshipChange,
  onClearFilters,
  hideToolbarClear = false,
}: FacilityListFiltersProps) {
  const active = search.trim() !== "" || voivodeshipCode !== "";

  const voivodeshipOptions = [
    { value: "", label: FACILITY_VOIVODESHIP_ALL },
    ...voivodeships.map((row) => ({ value: row.code, label: row.label })),
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
      <TrainerHubFilterSearch
        label={FACILITY_SEARCH_LABEL}
        value={search}
        placeholder={FACILITY_SEARCH_PLACEHOLDER}
        onChange={onSearchChange}
        className="sm:min-w-[14rem]"
      />
      <TrainerHubFilterSelect
        label={FACILITY_VOIVODESHIP_FILTER_LABEL}
        value={voivodeshipCode}
        name="voivodeship"
        options={voivodeshipOptions}
        onChange={onVoivodeshipChange}
      />
      {onClearFilters && !hideToolbarClear && active ? (
        <button
          type="button"
          className={cx(
            focusRingClassName,
            "inline-flex h-8 items-center rounded-full px-3 text-[13px] font-medium text-secondary",
          )}
          onClick={onClearFilters}
        >
          {FACILITY_CLEAR_FILTER}
        </button>
      ) : null}
    </div>
  );
}