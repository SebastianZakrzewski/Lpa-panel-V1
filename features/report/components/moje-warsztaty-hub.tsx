"use client";

import { useRouter } from "next/navigation";

import { MojeWarsztatyPromoBanner } from "@/features/report/components/moje-warsztaty-promo-banner";
import { MojeWarsztatyWorkshopsSection } from "@/features/report/components/moje-warsztaty-workshops-section";
import { WorkshopDetailDialog } from "@/features/report/components/workshop-detail-dialog";
import { buildMojeWarsztatyHubHref } from "@/features/report/domain/moje-warsztaty-routing";
import {
  MOJE_WARSZTATY_ALL_FACILITIES,
  MOJE_WARSZTATY_FACILITY_FILTER_LABEL,
  MOJE_WARSZTATY_FILTERS_HEADING,
  MOJE_WARSZTATY_YEAR_LABEL,
} from "@/features/report/domain/report-messages";
import {
  MOJE_WARSZTATY_BODY_TEXT_CLASS,
  MOJE_WARSZTATY_CARD_PADDING_CLASS,
  MOJE_WARSZTATY_CARD_SURFACE_CLASS,
  MOJE_WARSZTATY_SECTION_GAP_CLASS,
} from "@/features/report/components/moje-warsztaty-page-layout";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  data: MojeWarsztatyHubData;
  reportByMonth: Map<string, { status?: string; kind?: string | null }>;
};

const filterSelectClassName = cx(
  focusRingClassName,
  "min-h-11 w-full min-w-0 rounded-lg border border-primary bg-primary px-3",
  MOJE_WARSZTATY_BODY_TEXT_CLASS,
);

function hubHref(
  data: MojeWarsztatyHubData,
  patch: {
    year?: number;
    facilityId?: string | null;
    workshopId?: string | null;
  },
): string {
  return buildMojeWarsztatyHubHref({
    year: patch.year ?? data.year,
    facilityId:
      patch.facilityId !== undefined ? patch.facilityId : data.facilityFilter,
    tab: "list",
    workshopId:
      patch.workshopId !== undefined ? patch.workshopId : data.selectedWorkshop?.id ?? null,
  });
}

export function MojeWarsztatyHub({ data, reportByMonth }: Props) {
  const router = useRouter();

  function pushHref(href: string) {
    router.push(href);
  }

  function openWorkshopDetail(workshopId: string) {
    pushHref(hubHref(data, { workshopId }));
  }

  function closeWorkshopDetail() {
    pushHref(hubHref(data, { workshopId: null }));
  }

  return (
    <div className={cx("flex flex-col", MOJE_WARSZTATY_SECTION_GAP_CLASS)}>
      <MojeWarsztatyPromoBanner openMonths={data.openMonthsForPicker} />

      <section
        className={MOJE_WARSZTATY_CARD_SURFACE_CLASS}
        aria-labelledby="moje-warsztaty-controls"
      >
        <h2 id="moje-warsztaty-controls" className="sr-only">
          {MOJE_WARSZTATY_FILTERS_HEADING}
        </h2>

        <div
          className={cx(
            "grid gap-4 sm:grid-cols-2 lg:grid-cols-[7rem_minmax(0,1fr)] lg:items-end",
            MOJE_WARSZTATY_CARD_PADDING_CLASS,
          )}
        >
          <label className={cx("grid gap-1 font-semibold", MOJE_WARSZTATY_BODY_TEXT_CLASS)}>
            {MOJE_WARSZTATY_YEAR_LABEL}
            <select
              className={filterSelectClassName}
              value={data.year}
              onChange={(event) => {
                pushHref(hubHref(data, { year: Number.parseInt(event.target.value, 10) }));
              }}
            >
              {data.yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>

          <label
            className={cx(
              "grid gap-1 font-semibold sm:col-span-2 lg:col-span-1",
              MOJE_WARSZTATY_BODY_TEXT_CLASS,
            )}
          >
            {MOJE_WARSZTATY_FACILITY_FILTER_LABEL}
            <select
              className={filterSelectClassName}
              value={data.facilityFilter ?? ""}
              onChange={(event) => {
                const value = event.target.value;
                pushHref(
                  hubHref(data, {
                    facilityId: value === "" ? null : value,
                    workshopId: null,
                  }),
                );
              }}
            >
              <option value="">{MOJE_WARSZTATY_ALL_FACILITIES}</option>
              {data.facilities.map((facility) => (
                <option key={facility.id} value={facility.id}>
                  {facility.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <MojeWarsztatyWorkshopsSection
        listRows={data.listRows}
        onOpenWorkshop={openWorkshopDetail}
      />

      <WorkshopDetailDialog
        detail={data.selectedWorkshop}
        onOpenChange={(open) => {
          if (!open) {
            closeWorkshopDetail();
          }
        }}
      />
    </div>
  );
}