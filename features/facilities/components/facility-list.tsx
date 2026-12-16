"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { PanelBreadcrumb } from "@/features/account/components/panel-breadcrumb";
import { FacilityListFilters } from "@/features/facilities/components/facility-list-filters";
import {
  buildAdminFacilitiesListQuery,
  hasActiveFacilityListFilters,
  matchesFacilityListFilters,
  parseFacilityListFilterParams,
} from "@/features/facilities/domain/facility-list-filters";
import { isFacilityIncompleteForDisplay } from "@/features/facilities/domain/facility-profile";
import {
  EMPTY_FACILITY_LIST_MESSAGE,
  FACILITY_CLEAR_FILTER,
  FACILITY_FILTER_MISS,
  INCOMPLETE_CHIP_LABEL,
  STREET_FALLBACK,
} from "@/features/facilities/domain/facility-messages";
import type { VoivodeshipOption } from "@/features/facilities/repositories/facility-dictionaries-repository";
import type { FacilityRow } from "@/features/facilities/repositories/facilities-repository";

type FacilityListProps = {
  rows: FacilityRow[];
  voivodeships: VoivodeshipOption[];
};

const TABLE_LAYOUT_MIN_PX = 768;

export function FacilityList({ rows, voivodeships }: FacilityListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFilters = parseFacilityListFilterParams({
    q: searchParams.get("q") ?? undefined,
    voivodeship: searchParams.get("voivodeship") ?? undefined,
  });

  const [search, setSearch] = useState(initialFilters.search);
  const [voivodeshipCode, setVoivodeshipCode] = useState(initialFilters.voivodeshipCode);
  const [isWideLayout, setIsWideLayout] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${TABLE_LAYOUT_MIN_PX}px)`);
    const update = () => setIsWideLayout(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const voivodeshipLabelByCode = useMemo(() => {
    return new Map(voivodeships.map((row) => [row.code, row.label]));
  }, [voivodeships]);

  const filters = useMemo(
    () => ({ search, voivodeshipCode }),
  [search, voivodeshipCode]);

  const filteredRows = useMemo(
    () => rows.filter((row) => matchesFacilityListFilters(row, filters)),
    [rows, filters],
  );

  function syncUrl(next: { search: string; voivodeshipCode: string }) {
    const query = buildAdminFacilitiesListQuery({ filters: next });
    router.replace(`/facilities${query}`);
  }

  if (rows.length === 0) {
    return (
      <div>
        <h1 className="text-display-xs font-semibold text-primary">Placówki</h1>
        <p>{EMPTY_FACILITY_LIST_MESSAGE}</p>
        <p className="mt-4">
          <Link
            href="/facilities/new"
            className="inline-flex min-h-11 items-center rounded-full bg-brand-solid px-4 py-2 text-sm font-semibold text-primary focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-brand-solid"
          >
            Dodaj placówkę
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <PanelBreadcrumb items={[{ label: "Placówki" }]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-display-xs font-semibold text-primary">Placówki</h1>
        <Link
          href="/facilities/new"
          className="inline-flex min-h-11 items-center rounded-full bg-brand-solid px-4 py-2 text-sm font-semibold text-primary no-underline focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-brand-solid"
        >
          Dodaj placówkę
        </Link>
      </div>

      <FacilityListFilters
        search={search}
        voivodeshipCode={voivodeshipCode}
        voivodeships={voivodeships}
        onSearchChange={(value) => {
          setSearch(value);
          syncUrl({ search: value, voivodeshipCode });
        }}
        onVoivodeshipChange={(code) => {
          setVoivodeshipCode(code);
          syncUrl({ search, voivodeshipCode: code });
        }}
        hideToolbarClear={
          filteredRows.length === 0 && hasActiveFacilityListFilters(filters)
        }
        onClearFilters={() => {
          setSearch("");
          setVoivodeshipCode("");
          router.replace("/facilities");
        }}
      />

      {filteredRows.length === 0 && hasActiveFacilityListFilters(filters) ? (
        <div className="py-8 text-center text-secondary" role="status">
          <p>{FACILITY_FILTER_MISS}</p>
          <button
            type="button"
            className="mt-3 inline-flex min-h-11 items-center rounded-full border border-secondary bg-primary px-4 text-sm font-semibold text-primary focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-brand-solid"
            onClick={() => {
              setSearch("");
              setVoivodeshipCode("");
              router.replace("/facilities");
            }}
          >
            {FACILITY_CLEAR_FILTER}
          </button>
        </div>
      ) : isWideLayout ? (
        <table className="w-full border-collapse border border-secondary text-left text-sm">
          <thead>
            <tr className="text-xs font-semibold text-tertiary">
              <th className="border-b border-secondary p-3">Nazwa</th>
              <th className="border-b border-secondary p-3">Miejscowość</th>
              <th className="border-b border-secondary p-3">Województwo</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row) => (
              <FacilityTableRow
                key={row.id}
                row={row}
                voivodeshipLabel={voivodeshipLabelByCode.get(row.voivodeship_code ?? "") ?? "—"}
              />
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="divide-y divide-secondary border-y border-secondary">
          {filteredRows.map((row) => (
            <FacilityMobileRow
              key={row.id}
              row={row}
              voivodeshipLabel={voivodeshipLabelByCode.get(row.voivodeship_code ?? "") ?? ""}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function FacilityTableRow({
  row,
  voivodeshipLabel,
}: {
  row: FacilityRow;
  voivodeshipLabel: string;
}) {
  const incomplete = isFacilityIncompleteForDisplay({
    name: row.name,
    kind: row.kind,
    city: row.city,
    postalCode: row.postal_code,
    voivodeshipCode: row.voivodeship_code,
  });
  return (
    <tr className="border-b border-secondary">
      <td className="p-3">
        <Link
          href={`/facilities/${row.id}`}
          className="font-semibold text-primary no-underline hover:underline focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-brand-solid"
        >
          {row.name}
        </Link>{" "}
        {incomplete && (
          <span className="inline-block rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-700">
            {INCOMPLETE_CHIP_LABEL}
          </span>
        )}
      </td>
      <td className="p-3">{row.city ?? ""}</td>
      <td className="p-3">{voivodeshipLabel}</td>
    </tr>
  );
}

function FacilityMobileRow({
  row,
  voivodeshipLabel,
}: {
  row: FacilityRow;
  voivodeshipLabel: string;
}) {
  const incomplete = isFacilityIncompleteForDisplay({
    name: row.name,
    kind: row.kind,
    city: row.city,
    postalCode: row.postal_code,
    voivodeshipCode: row.voivodeship_code,
  });
  const streetLine = row.address?.trim() ? row.address : STREET_FALLBACK;
  const cityLine =
    voivodeshipLabel !== ""
      ? `${row.city ?? ""} · ${voivodeshipLabel}`
      : (row.city ?? "");

  return (
    <li>
      <Link
        href={`/facilities/${row.id}`}
        className="block py-3 text-primary no-underline hover:underline focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-brand-solid"
      >
        <div className="font-semibold">
          {row.name}{" "}
          {incomplete && (
            <span className="inline-block rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-700">
              {INCOMPLETE_CHIP_LABEL}
            </span>
          )}
        </div>
        <div className="text-sm text-secondary">{cityLine}</div>
        <div className="text-sm text-tertiary">{streetLine}</div>
      </Link>
    </li>
  );
}