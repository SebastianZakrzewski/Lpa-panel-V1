"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { MojeWarsztatyCalendarPanel } from "@/features/report/components/moje-warsztaty-calendar-panel";
import { MojeWarsztatyPromoBanner } from "@/features/report/components/moje-warsztaty-promo-banner";
import { MojeWarsztatyWorkshopsSection } from "@/features/report/components/moje-warsztaty-workshops-section";
import { WorkshopDetailDialog } from "@/features/report/components/workshop-detail-dialog";
import {
  buildMojeWarsztatyHubHref,
  buildMojeWarsztatyListaWarsztatowHref,
  buildMonthEditorHref,
} from "@/features/report/domain/moje-warsztaty-routing";
import {
  ADD_WORKSHOP_LABEL,
  MOJE_WARSZTATY_ALL_FACILITIES,
  MOJE_WARSZTATY_FACILITY_FILTER_LABEL,
  MOJE_WARSZTATY_FILTERS_HEADING,
  MOJE_WARSZTATY_TAB_CALENDAR,
  MOJE_WARSZTATY_YEAR_LABEL,
} from "@/features/report/domain/report-messages";
import { TRAINER_HUB_BUTTON_SECONDARY_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import { Button } from "@/components/base/buttons/button";
import {
  MOJE_WARSZTATY_CARD_PADDING_CLASS,
  MOJE_WARSZTATY_CARD_RADIUS_CLASS,
  MOJE_WARSZTATY_CARD_SURFACE_CLASS,
  MOJE_WARSZTATY_SECTION_GAP_CLASS,
} from "@/features/report/components/moje-warsztaty-page-layout";
import { TRAINER_HUB_SECTION_TITLE_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import { TrainerHubFilterSelect } from "@/features/report/components/trainer-hub-filter-controls";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
import { cx } from "@/utils/cx";

/** Re-enable when workshop calendar (W6) is ready for trainers. */
const SHOW_MOJE_WARSZTATY_CALENDAR = false;

type Props = {
  data: MojeWarsztatyHubData;
};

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

export function MojeWarsztatyHub({ data }: Props) {
  const router = useRouter();

  useEffect(() => {
    if (window.location.hash !== "#lista-warsztatow") {
      return;
    }
    document.getElementById("lista-warsztatow")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, []);

  function pushHref(href: string) {
    router.push(href);
  }

  function openWorkshopDetail(workshopId: string) {
    pushHref(hubHref(data, { workshopId }));
  }

  function closeWorkshopDetail() {
    pushHref(hubHref(data, { workshopId: null }));
  }

  const addWorkshopHref = data.openMonthsForPicker[0]
    ? buildMonthEditorHref(data.openMonthsForPicker[0].slice(0, 7), {
        newWorkshop: true,
        returnTo: "months",
      })
    : null;
  const listHasWorkshops = data.listRows.length > 0;

  return (
    <div className={cx("flex flex-col", MOJE_WARSZTATY_SECTION_GAP_CLASS)}>
      <MojeWarsztatyPromoBanner
        actions={
          listHasWorkshops ? (
            <AddRecordButton href={addWorkshopHref} label={ADD_WORKSHOP_LABEL} />
          ) : null
        }
      />

      <section role="region" aria-labelledby="moje-warsztaty-controls">
        <h2 id="moje-warsztaty-controls" className="sr-only">
          {MOJE_WARSZTATY_FILTERS_HEADING}
        </h2>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <TrainerHubFilterSelect
            label={MOJE_WARSZTATY_YEAR_LABEL}
            value={String(data.year)}
            options={data.yearOptions.map((year) => ({
              value: String(year),
              label: String(year),
            }))}
            onChange={(value) => {
              pushHref(hubHref(data, { year: Number.parseInt(value, 10) }));
            }}
          />
          <TrainerHubFilterSelect
            label={MOJE_WARSZTATY_FACILITY_FILTER_LABEL}
            value={data.facilityFilter ?? ""}
            className="max-w-full sm:max-w-[20rem]"
            options={[
              { value: "", label: MOJE_WARSZTATY_ALL_FACILITIES },
              ...data.facilities.map((facility) => ({
                value: facility.id,
                label: facility.name,
              })),
            ]}
            onChange={(value) => {
              pushHref(
                hubHref(data, {
                  facilityId: value === "" ? null : value,
                  workshopId: null,
                }),
              );
            }}
          />
        </div>
      </section>

      {SHOW_MOJE_WARSZTATY_CALENDAR ? (
        <section
          aria-labelledby="moje-warsztaty-calendar-heading"
          className={cx(
            MOJE_WARSZTATY_CARD_RADIUS_CLASS,
            MOJE_WARSZTATY_CARD_SURFACE_CLASS,
            "ring-1 ring-black/10",
          )}
        >
          <h2
            id="moje-warsztaty-calendar-heading"
            className={cx(
              "border-b border-black/10 px-4 py-3",
              TRAINER_HUB_SECTION_TITLE_CLASS,
            )}
          >
            {MOJE_WARSZTATY_TAB_CALENDAR}
          </h2>
          <div className={MOJE_WARSZTATY_CARD_PADDING_CLASS}>
            <MojeWarsztatyCalendarPanel
              year={data.year}
              calendarMonthYm={data.calendarMonthYm}
              sources={data.calendarSources}
              onSelectWorkshop={openWorkshopDetail}
            />
          </div>
        </section>
      ) : null}

      <div id="lista-warsztatow">
        <MojeWarsztatyWorkshopsSection
          listRows={data.listRows}
          addWorkshopHref={listHasWorkshops ? null : addWorkshopHref}
          onOpenWorkshop={openWorkshopDetail}
          onDeleteSuccess={() => {
            const href = buildMojeWarsztatyListaWarsztatowHref({
              year: data.year,
              facilityId: data.facilityFilter,
            });
            pushHref(href);
            router.refresh();
          }}
        />
      </div>

      <WorkshopDetailDialog
        detail={data.selectedWorkshop}
        editReturnTo="months"
        onOpenChange={(open) => {
          if (!open) {
            closeWorkshopDetail();
          }
        }}
      />
    </div>
  );
}

function AddRecordButton({ href, label }: { href: string | null; label: string }) {
  if (!href) {
    return (
      <Button
        isDisabled
        aria-disabled="true"
        color="secondary"
        className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
        data-testid="add-workshop-disabled-pill"
      >
        {`+ ${label}`}
      </Button>
    );
  }

  return (
    <Button href={href} color="secondary" className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}>
      {`+ ${label}`}
    </Button>
  );
}