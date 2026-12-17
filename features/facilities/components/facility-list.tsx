"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { archiveFacilityAction } from "@/features/facilities/actions/archive-facility-action";
import { ListRowDeleteButton } from "@/features/report/components/list-row-delete-button";
import { Building07 } from "@untitledui/icons";

import {
  FacilityArchiveConfirmDialog,
  type FacilityArchiveConfirmTarget,
} from "@/features/facilities/components/facility-archive-confirm-dialog";
import { FacilityDetailDialog } from "@/features/facilities/components/facility-detail-dialog";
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
  FACILITIES_PROMO_TAGLINE,
  FACILITY_CLEAR_FILTER,
  FACILITY_FILTER_MISS,
  FACILITY_FILTER_MISS_HINT,
  INCOMPLETE_CHIP_LABEL,
  NOT_FOUND_MESSAGE,
} from "@/features/facilities/domain/facility-messages";
import type { VoivodeshipOption } from "@/features/facilities/repositories/facility-dictionaries-repository";
import type { FacilityRow } from "@/features/facilities/repositories/facilities-repository";
import {
  TrainerHubEmptyState,
  TrainerHubListFrame,
} from "@/features/report/components/trainer-hub-empty-state";
import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import {
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_LIST_HEADER_CELL_CLASS,
  TRAINER_HUB_LIST_HEADER_ROW_CLASS,
  TRAINER_HUB_LIST_PRIMARY_CLASS,
  TRAINER_HUB_LIST_ROW_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { Button } from "@/components/base/buttons/button";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

const facilitiesPromoArtSrc = "/images/pulpit/placowki-window.webp";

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
  const [openFacilityId, setOpenFacilityId] = useState<string | null>(null);
  const [archiveConfirm, setArchiveConfirm] = useState<FacilityArchiveConfirmTarget | null>(null);
  const [listFormError, setListFormError] = useState<string | null>(null);

  const voivodeshipLabelByCode = useMemo(() => {
    return new Map(voivodeships.map((row) => [row.code, row.label]));
  }, [voivodeships]);

  const filters = useMemo(
    () => ({ search, voivodeshipCode }),
    [search, voivodeshipCode],
  );

  const filteredRows = useMemo(
    () => rows.filter((row) => matchesFacilityListFilters(row, filters)),
    [rows, filters],
  );

  function syncUrl(next: { search: string; voivodeshipCode: string }) {
    const query = buildAdminFacilitiesListQuery({ filters: next });
    router.replace(`/facilities${query}`);
  }

  return (
    <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <TrainerHubPromoBanner
        headingId="facilities-promo-heading"
        title="Placówki"
        tagline={FACILITIES_PROMO_TAGLINE}
        desktopArtSrc={facilitiesPromoArtSrc}
        mobileArtSrc={facilitiesPromoArtSrc}
        desktopArtObjectClassName="object-cover object-center"
        mobileArtObjectClassName="object-cover object-center"
        size="compact"
        actions={
          rows.length > 0 ? (
            <Button
              href="/facilities/new"
              color="secondary"
              className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
            >
              + Dodaj placówkę
            </Button>
          ) : null
        }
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
        {listFormError ? (
          <p role="alert" className="border-b border-black/10 px-4 py-3 text-sm text-error-primary">
            {listFormError}
          </p>
        ) : null}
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
            onOpen={setOpenFacilityId}
            onRequestArchive={(target) => {
              setListFormError(null);
              setArchiveConfirm(target);
            }}
          />
        )}
      </TrainerHubListFrame>
      <FacilityArchiveConfirmDialog
        target={archiveConfirm}
        onOpenChange={(open) => {
          if (!open) {
            setArchiveConfirm(null);
          }
        }}
        onConfirm={async () => {
          if (!archiveConfirm) {
            return;
          }
          const facilityId = archiveConfirm.id;
          const result = await archiveFacilityAction({ facilityId });
          if (result.ok) {
            setArchiveConfirm(null);
            if (openFacilityId === facilityId) {
              setOpenFacilityId(null);
            }
            router.refresh();
            return;
          }
          setArchiveConfirm(null);
          setListFormError(result.formError ?? NOT_FOUND_MESSAGE);
        }}
      />
      <FacilityDetailDialog
        detail={
          openFacilityId
            ? (() => {
                const row = rows.find((item) => item.id === openFacilityId);
                if (!row) {
                  return null;
                }
                return {
                  id: row.id,
                  name: row.name,
                  city: row.city?.trim() ? row.city : "—",
                  voivodeshipLabel: voivodeshipLabelByCode.get(row.voivodeship_code ?? "") ?? "—",
                  incomplete: isFacilityIncompleteForDisplay({
                    name: row.name,
                    kind: row.kind,
                    city: row.city,
                    postalCode: row.postal_code,
                    voivodeshipCode: row.voivodeship_code,
                  }),
                };
              })()
            : null
        }
        onOpenChange={(open) => {
          if (!open) {
            setOpenFacilityId(null);
          }
        }}
      />
    </div>
  );
}

const FACILITY_LIST_COLUMNS_CLASS =
  "sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]";

function FacilityRows({
  rows,
  voivodeshipLabelByCode,
  onOpen,
  onRequestArchive,
}: {
  rows: FacilityRow[];
  voivodeshipLabelByCode: Map<string, string>;
  onOpen: (facilityId: string) => void;
  onRequestArchive: (target: FacilityArchiveConfirmTarget) => void;
}) {
  return (
    <div>
      <div
        className={cx(TRAINER_HUB_LIST_HEADER_ROW_CLASS, FACILITY_LIST_COLUMNS_CLASS)}
        aria-hidden
      >
        <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>Nazwa</span>
        <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>Miejscowość</span>
        <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>Województwo</span>
      </div>
      <ul className="divide-y divide-black/10" aria-label="Lista placówek">
        {rows.map((row) => (
            <FacilityListRow
            key={row.id}
            row={row}
            voivodeshipLabel={voivodeshipLabelByCode.get(row.voivodeship_code ?? "") ?? "—"}
            onOpen={onOpen}
            onRequestArchive={() => onRequestArchive({ id: row.id, name: row.name })}
          />
        ))}
      </ul>
    </div>
  );
}

function FacilityListRow({
  row,
  voivodeshipLabel,
  onOpen,
  onRequestArchive,
}: {
  row: FacilityRow;
  voivodeshipLabel: string;
  onOpen: (facilityId: string) => void;
  onRequestArchive: () => void;
}) {
  const incomplete = isFacilityIncompleteForDisplay({
    name: row.name,
    kind: row.kind,
    city: row.city,
    postalCode: row.postal_code,
    voivodeshipCode: row.voivodeship_code,
  });

  return (
    <li className="relative">
      <button
        type="button"
        className={cx(
          focusRingClassName,
          TRAINER_HUB_LIST_ROW_CLASS,
          FACILITY_LIST_COLUMNS_CLASS,
          "w-full pr-12 text-left text-primary",
        )}
        onClick={() => {
          onOpen(row.id);
        }}
      >
        <span className={TRAINER_HUB_LIST_PRIMARY_CLASS}>
          {row.name}
          {incomplete ? (
            <span className="ms-2 font-normal text-tertiary">{INCOMPLETE_CHIP_LABEL}</span>
          ) : null}
        </span>
        <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{row.city ?? "—"}</span>
        <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{voivodeshipLabel}</span>
      </button>
      <span className="absolute inset-y-0 right-2 flex items-center">
        <ListRowDeleteButton label={`Usuń ${row.name}`} onDelete={onRequestArchive} />
      </span>
    </li>
  );
}