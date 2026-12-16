"use client";

import { useId } from "react";

import {
  FACILITY_CLEAR_FILTER,
  FACILITY_SEARCH_LABEL,
  FACILITY_SEARCH_PLACEHOLDER,
  FACILITY_VOIVODESHIP_ALL,
  FACILITY_VOIVODESHIP_FILTER_LABEL,
} from "@/features/facilities/domain/facility-messages";
import type { VoivodeshipOption } from "@/features/facilities/repositories/facility-dictionaries-repository";

type FacilityListFiltersProps = {
  search: string;
  voivodeshipCode: string;
  voivodeships: VoivodeshipOption[];
  onSearchChange: (value: string) => void;
  onVoivodeshipChange: (code: string) => void;
  onClearFilters?: () => void;
  showClearWhenInactive?: boolean;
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
  showClearWhenInactive = false,
  hideToolbarClear = false,
}: FacilityListFiltersProps) {
  const searchId = useId();
  const voivodeshipId = useId();
  const active = search.trim() !== "" || voivodeshipCode !== "";

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label htmlFor={searchId} className="grid gap-1 text-sm font-semibold text-primary">
        {FACILITY_SEARCH_LABEL}
        <input
          id={searchId}
          type="search"
          name="q"
          value={search}
          placeholder={FACILITY_SEARCH_PLACEHOLDER}
          aria-label={FACILITY_SEARCH_PLACEHOLDER}
          className="min-h-11 min-w-[12rem] rounded-lg border border-secondary bg-primary px-3 py-2 text-base text-primary focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-brand-solid"
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>
      <label
        htmlFor={voivodeshipId}
        className="grid gap-1 text-sm font-semibold text-primary"
      >
        {FACILITY_VOIVODESHIP_FILTER_LABEL}
        <select
          id={voivodeshipId}
          name="voivodeship"
          value={voivodeshipCode}
          className="min-h-11 min-w-[12rem] rounded-lg border border-secondary bg-primary px-3 py-2 text-base text-primary focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-brand-solid"
          onChange={(event) => onVoivodeshipChange(event.target.value)}
        >
          <option value="">{FACILITY_VOIVODESHIP_ALL}</option>
          {voivodeships.map((row) => (
            <option key={row.code} value={row.code}>
              {row.label}
            </option>
          ))}
        </select>
      </label>
      {onClearFilters && !hideToolbarClear && (active || showClearWhenInactive) && active && (
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-full border border-secondary bg-primary px-4 text-sm font-semibold text-primary focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-brand-solid"
          onClick={onClearFilters}
        >
          {FACILITY_CLEAR_FILTER}
        </button>
      )}
    </div>
  );
}