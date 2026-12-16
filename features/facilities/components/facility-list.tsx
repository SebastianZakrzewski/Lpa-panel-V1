"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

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
import {
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_RADIUS_CLASS,
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_PAGE_TITLE_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { Button } from "@/components/base/buttons/button";
import { Table, TableCard } from "@/components/application/table/table";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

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
      <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>Placówki</h1>
          <Button href="/facilities/new" className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}>
            Dodaj placówkę
          </Button>
        </header>
        <p className="text-sm text-secondary">{EMPTY_FACILITY_LIST_MESSAGE}</p>
      </div>
    );
  }

  return (
    <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>Placówki</h1>
        <Button href="/facilities/new" className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}>
          Dodaj placówkę
        </Button>
      </header>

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
          <p className="text-sm">{FACILITY_FILTER_MISS}</p>
          <Button
            type="button"
            color="secondary"
            className={cx("mt-3", TRAINER_HUB_BUTTON_SECONDARY_CLASS)}
            onClick={() => {
              setSearch("");
              setVoivodeshipCode("");
              router.replace("/facilities");
            }}
          >
            {FACILITY_CLEAR_FILTER}
          </Button>
        </div>
      ) : isWideLayout ? (
        <TableCard.Root
          className={cx(TRAINER_HUB_CARD_RADIUS_CLASS, "bg-transparent shadow-none ring-0")}
        >
          <TableCard.Header title="Lista placówek" badge={filteredRows.length} />
          <div className={TRAINER_HUB_CARD_PADDING_CLASS}>
            <Table aria-label="Lista placówek" className="-mx-4 sm:-mx-6">
              <Table.Header>
                <Table.Head id="name" label="Nazwa" isRowHeader />
                <Table.Head id="city" label="Miejscowość" />
                <Table.Head id="voivodeship" label="Województwo" />
              </Table.Header>
              <Table.Body>
                {filteredRows.map((row) => (
                  <FacilityTableRow
                    key={row.id}
                    row={row}
                    voivodeshipLabel={
                      voivodeshipLabelByCode.get(row.voivodeship_code ?? "") ?? "—"
                    }
                    onOpen={() => router.push(`/facilities/${row.id}`)}
                  />
                ))}
              </Table.Body>
            </Table>
          </div>
        </TableCard.Root>
      ) : (
        <ul className="space-y-3" aria-label="Lista placówek">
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
  onOpen,
}: {
  row: FacilityRow;
  voivodeshipLabel: string;
  onOpen: () => void;
}) {
  const incomplete = isFacilityIncompleteForDisplay({
    name: row.name,
    kind: row.kind,
    city: row.city,
    postalCode: row.postal_code,
    voivodeshipCode: row.voivodeship_code,
  });
  return (
    <Table.Row className="cursor-pointer" onAction={onOpen}>
      <Table.Cell className="font-semibold text-primary">
        {row.name}{" "}
        {incomplete && (
          <span className="inline-block rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-700">
            {INCOMPLETE_CHIP_LABEL}
          </span>
        )}
      </Table.Cell>
      <Table.Cell>{row.city ?? ""}</Table.Cell>
      <Table.Cell>{voivodeshipLabel}</Table.Cell>
    </Table.Row>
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
        className={cx(
          focusRingClassName,
          "flex flex-col gap-2 rounded-lg border border-secondary bg-primary p-4 text-primary no-underline",
        )}
      >
        <div className="font-semibold">
          {row.name}{" "}
          {incomplete && (
            <span className="inline-block rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-700">
              {INCOMPLETE_CHIP_LABEL}
            </span>
          )}
        </div>
        <p className="text-sm text-secondary">{cityLine}</p>
        <p className="text-sm text-tertiary">{streetLine}</p>
      </Link>
    </li>
  );
}