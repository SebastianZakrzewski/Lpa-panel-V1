"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AddWorkshopHeaderButton } from "@/features/report/components/add-workshop-header-button";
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
  MOJE_WARSZTATY_TAB_LIST,
  MOJE_WARSZTATY_YEAR_LABEL,
} from "@/features/report/domain/report-messages";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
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
    tab?: "list" | "calendar";
    workshopId?: string | null;
    calendarMonth?: string | null;
  },
): string {
  return buildMojeWarsztatyHubHref({
    year: patch.year ?? data.year,
    facilityId:
      patch.facilityId !== undefined ? patch.facilityId : data.facilityFilter,
    tab: patch.tab ?? (data.tab === "calendar" ? "calendar" : "list"),
    workshopId:
      patch.workshopId !== undefined ? patch.workshopId : data.selectedWorkshop?.id ?? null,
    calendarMonth: patch.calendarMonth ?? data.calendarMonthYm,
  });
}

function HubTab({
  href,
  label,
  selected,
}: {
  href: string;
  label: string;
  selected: boolean;
}) {
  return (
    <Link
      href={href}
      role="tab"
      aria-selected={selected}
      className={cx(
        focusRingClassName,
        "flex min-h-11 flex-1 items-center justify-center px-3 py-2 text-sm font-semibold no-underline sm:flex-none sm:px-4",
        selected
          ? "bg-secondary text-primary shadow-[inset_0_-2px_0_var(--color-brand-500)]"
          : "text-primary",
      )}
    >
      {label}
    </Link>
  );
}

export function MojeWarsztatyHub({ data, reportByMonth }: Props) {
  const router = useRouter();
  const listView = data.tab !== "calendar";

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

        <div className="border-b border-secondary px-4 py-4 sm:px-6">
          <div
            className="flex w-full overflow-hidden rounded-full border border-primary sm:inline-flex sm:w-auto"
            role="tablist"
            aria-label="Widok warsztatów"
          >
            <HubTab
              href={hubHref(data, { tab: "list", workshopId: null })}
              label={MOJE_WARSZTATY_TAB_LIST}
              selected={listView}
            />
            <HubTab
              href={hubHref(data, { tab: "calendar", workshopId: null })}
              label={MOJE_WARSZTATY_TAB_CALENDAR}
              selected={!listView}
            />
          </div>
        </div>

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
              requireMonthPicker
              returnTo="months"
            />
          </div>
        </div>
      </section>

      <MojeWarsztatyWorkshopsSection
        view={listView ? "list" : "calendar"}
        listRows={data.listRows}
        calendarMonthYm={data.calendarMonthYm}
        calendarSources={data.calendarSources}
        year={data.year}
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