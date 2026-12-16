"use client";

import { useRouter } from "next/navigation";

import { AddWorkshopHeaderButton } from "@/features/report/components/add-workshop-header-button";
import { MojeWarsztatyCalendarPanel } from "@/features/report/components/moje-warsztaty-calendar-panel";
import { MojeWarsztatyWorkshopsSection } from "@/features/report/components/moje-warsztaty-workshops-section";
import { WorkshopDetailDialog } from "@/features/report/components/workshop-detail-dialog";
import { buildMojeWarsztatyHubHref } from "@/features/report/domain/moje-warsztaty-routing";
import {
  MOJE_WARSZTATY_ALL_FACILITIES,
  MOJE_WARSZTATY_FACILITY_FILTER_LABEL,
  MOJE_WARSZTATY_FILTERS_HEADING,
  MOJE_WARSZTATY_PAGE_SUBTITLE,
  MOJE_WARSZTATY_PAGE_TITLE,
  MOJE_WARSZTATY_TAB_CALENDAR,
  MOJE_WARSZTATY_YEAR_LABEL,
} from "@/features/report/domain/report-messages";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
import { TableCard } from "@/components/application/table/table";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  data: MojeWarsztatyHubData;
  reportByMonth: Map<string, { status?: string; kind?: string | null }>;
};

const filterSelectClassName = cx(
  focusRingClassName,
  "min-h-11 w-full min-w-0 rounded-lg border border-primary bg-primary px-3 text-md",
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
    <div className="flex flex-col gap-6">
      <header className="max-w-3xl">
        <h1 className="text-display-xs font-semibold text-primary">{MOJE_WARSZTATY_PAGE_TITLE}</h1>
        <p className="mt-1 text-md text-secondary">{MOJE_WARSZTATY_PAGE_SUBTITLE}</p>
      </header>

      <section
        className="rounded-xl border border-secondary bg-primary shadow-xs"
        aria-labelledby="moje-warsztaty-controls"
      >
        <h2 id="moje-warsztaty-controls" className="sr-only">
          {MOJE_WARSZTATY_FILTERS_HEADING}
        </h2>

        <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[7rem_minmax(0,1fr)_auto] lg:items-end lg:gap-4">
          <label className="grid gap-1 text-sm font-semibold">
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

          <label className="grid gap-1 text-sm font-semibold sm:col-span-2 lg:col-span-1">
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

          <div className="sm:col-span-2 lg:col-span-1 lg:justify-self-end">
            <AddWorkshopHeaderButton
              year={data.year}
              openMonths={data.openMonthsForPicker}
              reportByMonth={reportByMonth}
              returnTo="months"
            />
          </div>
        </div>
      </section>

      <TableCard.Root className="ring-1 ring-secondary">
        <TableCard.Header title={MOJE_WARSZTATY_TAB_CALENDAR} />
        <div className="px-4 py-4 sm:px-6 sm:py-5">
          <MojeWarsztatyCalendarPanel
            year={data.year}
            calendarMonthYm={data.calendarMonthYm}
            sources={data.calendarSources}
            listRows={data.listRows}
            onSelectWorkshop={openWorkshopDetail}
          />
        </div>
      </TableCard.Root>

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