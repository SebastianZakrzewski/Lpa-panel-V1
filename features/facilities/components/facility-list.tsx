"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building07 } from "@untitledui/icons";

import { FacilityListFilters } from "@/features/facilities/components/facility-list-filters";
import {
  buildAdminFacilitiesListQuery,
  hasActiveFacilityListFilters,
  matchesFacilityListFilters,
  parseFacilityListFilterParams,
} from "@/features/facilities/domain/facility-list-filters";
import { isFacilityIncompleteForDisplay } from "@/features/facilities/domain/facility-profile";
import {
  EMPTY_FACILITY_LIST_HINT,
  EMPTY_FACILITY_LIST_MESSAGE,
  FACILITY_CLEAR_FILTER,
  FACILITY_FILTER_MISS,
  FACILITY_FILTER_MISS_HINT,
  INCOMPLETE_CHIP_LABEL,
} from "@/features/facilities/domain/facility-messages";
import type { VoivodeshipOption } from "@/features/facilities/repositories/facility-dictionaries-repository";
import type { FacilityRow } from "@/features/facilities/repositories/facilities-repository";
import {
  TrainerHubEmptyState,
  TrainerHubListFrame,
} from "@/features/report/components/trainer-hub-empty-state";
import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import { TRAINER_HUB_PROMO_TAGLINE } from "@/features/report/domain/report-messages";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
  TRAINER_HUB_UI_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { Button } from "@/components/base/buttons/button";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type FacilityListProps = {
  rows: FacilityRow[];
  voivodeships: VoivodeshipOption[];
};

export function FacilityList({ rows, voivodeships }: FacilityListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFilters = parseFacilityListFilterParams({
    q: searchParams.get("q") ?? undefined,
    voivodeship: searchParams.get("voivodeship") ?? undefined,
  });

  const [search, setSearch] = useState(initialFilters.search);
  const [voivodeshipCode, setVoivodeshipCode] = useState(initialFilters.voivodeshipCode);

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

  const addFacilityPromoButton = (
    <Button
      href="/facilities/new"
      className={cx(focusRingClassName, TRAINER_HUB_BUTTON_PRIMARY_CLASS, "w-full sm:w-fit")}
    >
      + Dodaj placówkę
    </Button>
  );

  return (
    <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <TrainerHubPromoBanner
        headingId="facilities-promo-heading"
        title="Placówki"
        tagline={TRAINER_HUB_PROMO_TAGLINE}
        desktopArtSrc="/images/pulpit/placowki_window.png"
        mobileArtSrc="/images/pulpit/placowki_window.png"
        desktopArtObjectClassName="object-cover object-center"
        mobileArtObjectClassName="object-cover object-center"
        size="compact"
        actions={addFacilityPromoButton}
      />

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

      <TrainerHubListFrame>
        {rows.length === 0 ? (
          <TrainerHubEmptyState
            icon={Building07}
            title={EMPTY_FACILITY_LIST_MESSAGE}
            description={EMPTY_FACILITY_LIST_HINT}
            action={
              <Button
                href="/facilities/new"
                color="secondary"
                className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
              >
                + Dodaj placówkę
              </Button>
            }
          />
        ) : filteredRows.length === 0 && hasActiveFacilityListFilters(filters) ? (
          <TrainerHubEmptyState
            icon={Building07}
            title={FACILITY_FILTER_MISS}
            description={FACILITY_FILTER_MISS_HINT}
            action={
              <Button
                type="button"
                color="secondary"
                className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
                onClick={() => {
                  setSearch("");
                  setVoivodeshipCode("");
                  router.replace("/facilities");
                }}
              >
                {FACILITY_CLEAR_FILTER}
              </Button>
            }
          />
        ) : (
          <FacilityRows
            rows={filteredRows}
            voivodeshipLabelByCode={voivodeshipLabelByCode}
          />
        )}
      </TrainerHubListFrame>
    </div>
  );
}

const FACILITY_ROW_GRID_CLASS =
  "grid grid-cols-1 gap-0.5 px-4 py-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-4 sm:px-6";

function FacilityRows({
  rows,
  voivodeshipLabelByCode,
}: {
  rows: FacilityRow[];
  voivodeshipLabelByCode: Map<string, string>;
}) {
  return (
    <div>
      <div
        className="hidden bg-secondary sm:grid sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-4 sm:px-6 sm:py-2"
        aria-hidden
      >
        <span className="text-xs font-semibold text-quaternary">Nazwa</span>
        <span className="text-xs font-semibold text-quaternary">Miejscowość</span>
        <span className="text-xs font-semibold text-quaternary">Województwo</span>
      </div>
      <ul className="divide-y divide-black/10" aria-label="Lista placówek">
        {rows.map((row) => (
          <FacilityListRow
            key={row.id}
            row={row}
            voivodeshipLabel={voivodeshipLabelByCode.get(row.voivodeship_code ?? "") ?? "—"}
          />
        ))}
      </ul>
    </div>
  );
}

function FacilityListRow({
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
    <li>
      <Link
        href={`/facilities/${row.id}`}
        className={cx(
          focusRingClassName,
          FACILITY_ROW_GRID_CLASS,
          "text-primary no-underline transition-colors duration-200 hover:bg-[#f7f7f7]",
        )}
      >
        <span className={cx("font-medium text-primary", TRAINER_HUB_UI_TEXT_CLASS)}>
          {row.name}
          {incomplete ? (
            <span className="ms-2 font-normal text-tertiary">{INCOMPLETE_CHIP_LABEL}</span>
          ) : null}
        </span>
        <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{row.city ?? "—"}</span>
        <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{voivodeshipLabel}</span>
      </Link>
    </li>
  );
}