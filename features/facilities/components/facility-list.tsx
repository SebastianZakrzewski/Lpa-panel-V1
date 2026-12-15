"use client";

import Link from "next/link";

import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  EMPTY_FACILITY_LIST_MESSAGE,
  INCOMPLETE_CHIP_LABEL,
  STREET_FALLBACK,
} from "@/features/facilities/domain/facility-messages";
import {
  FACILITY_EMPTY_NAME_DB_SENTINEL,
  mapFacilityRowToFormState,
  type FacilityRow,
} from "@/features/facilities/repositories/facilities-repository";

type FacilityListProps = {
  rows: FacilityRow[];
};

function displayListName(name: string): string {
  return name === FACILITY_EMPTY_NAME_DB_SENTINEL ? "" : name;
}

export function FacilityList({ rows }: FacilityListProps) {
  if (rows.length === 0) {
    return (
      <div>
        <h1 className="text-display-xs font-semibold text-primary">Placówki</h1>
        <p>{EMPTY_FACILITY_LIST_MESSAGE}</p>
        <p className="mt-4">
          <Link
            href="/facilities/new"
            className="inline-flex min-h-11 items-center rounded-full bg-brand-solid px-4 py-2 text-sm font-semibold text-primary"
          >
            Dodaj placówkę
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-display-xs font-semibold text-primary">Placówki</h1>
        <Link
          href="/facilities/new"
          className="inline-flex min-h-11 items-center rounded-full bg-brand-solid px-4 py-2 text-sm font-semibold text-primary"
        >
          Dodaj placówkę
        </Link>
      </div>
      <ul className="divide-y divide-secondary border-y border-secondary">
        {rows.map((row) => {
          const form = mapFacilityRowToFormState(row);
          const assessed = assessFacility(form);
          const incomplete = assessed.ok && !assessed.isComplete;
          const streetLine = form.street.trim() ? form.street : STREET_FALLBACK;
          const listName = displayListName(row.name);

          return (
            <li key={row.id}>
              <Link
                href={`/facilities/${row.id}`}
                className="block py-3 text-primary no-underline hover:underline"
              >
                <div className="font-semibold">
                  {listName || "—"}{" "}
                  {incomplete && (
                    <span className="inline-block rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-700">
                      {INCOMPLETE_CHIP_LABEL}
                    </span>
                  )}
                </div>
                <div>{row.city ?? ""}</div>
                <div className="text-sm text-tertiary">{streetLine}</div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
