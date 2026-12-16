"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AddWorkshopHeaderButton } from "@/features/report/components/add-workshop-header-button";
import { MojeWarsztatyCalendarPanel } from "@/features/report/components/moje-warsztaty-calendar-panel";
import { WorkshopListStatusChip } from "@/features/report/components/moje-warsztaty-chips";
import { WorkshopDetailDialog } from "@/features/report/components/workshop-detail-dialog";
import { buildMojeWarsztatyHubHref } from "@/features/report/domain/moje-warsztaty-routing";
import {
  MOJE_WARSZTATY_ALL_FACILITIES,
  MOJE_WARSZTATY_EMPTY_YEAR,
  MOJE_WARSZTATY_FACILITY_FILTER_LABEL,
  MOJE_WARSZTATY_FILTERS_HEADING,
  MOJE_WARSZTATY_LIST_MODEL_HEADER,
  MOJE_WARSZTATY_LIST_STATUS_HEADER,
  MOJE_WARSZTATY_LIST_TERMIN_HEADER,
  MOJE_WARSZTATY_PAGE_SUBTITLE,
  MOJE_WARSZTATY_PAGE_TITLE,
  MOJE_WARSZTATY_TAB_CALENDAR,
  MOJE_WARSZTATY_TAB_LIST,
  MOJE_WARSZTATY_YEAR_LABEL,
} from "@/features/report/domain/report-messages";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
import { Table, TableCard } from "@/components/application/table/table";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  data: MojeWarsztatyHubData;
  reportByMonth: Map<string, { status?: string; kind?: string | null }>;
};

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
        "min-h-11 px-4 py-2 text-sm font-semibold no-underline",
        selected ? "bg-secondary text-primary shadow-[inset_0_-2px_0_var(--color-brand-500)]" : "text-primary",
      )}
    >
      {label}
    </Link>
  );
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

  const listTab = data.tab !== "calendar";
  const calendarTab = data.tab === "calendar";

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-display-xs font-semibold text-primary">{MOJE_WARSZTATY_PAGE_TITLE}</h1>
          <p className="mt-1 text-md text-secondary">{MOJE_WARSZTATY_PAGE_SUBTITLE}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div
            className="inline-flex overflow-hidden rounded-full border border-primary"
            role="tablist"
            aria-label="Widok"
          >
            <HubTab
              href={hubHref(data, { tab: "list", workshopId: null })}
              label={MOJE_WARSZTATY_TAB_LIST}
              selected={listTab}
            />
            <HubTab
              href={hubHref(data, { tab: "calendar", workshopId: null })}
              label={MOJE_WARSZTATY_TAB_CALENDAR}
              selected={calendarTab}
            />
          </div>
          <label className="grid gap-1 text-sm font-semibold">
            {MOJE_WARSZTATY_YEAR_LABEL}
            <select
              className={cx(
                focusRingClassName,
                "min-h-11 rounded-lg border border-primary bg-primary px-3 text-md",
              )}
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
          <AddWorkshopHeaderButton
            year={data.year}
            openMonths={data.openMonthsForPicker}
            reportByMonth={reportByMonth}
            requireMonthPicker
            returnTo="months"
          />
        </div>
      </header>

      <section aria-labelledby="moje-warsztaty-filters">
        <h2 id="moje-warsztaty-filters" className="sr-only">
          {MOJE_WARSZTATY_FILTERS_HEADING}
        </h2>
        <div className="flex flex-wrap gap-3">
          <label className="grid min-w-[12rem] flex-1 gap-1 text-sm font-semibold">
            {MOJE_WARSZTATY_FACILITY_FILTER_LABEL}
            <select
              className={cx(
                focusRingClassName,
                "min-h-11 rounded-lg border border-primary bg-primary px-3 text-md",
              )}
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

      {listTab ? (
        <div className="space-y-4">
          {data.listRows.length === 0 ? (
            <p role="status">{MOJE_WARSZTATY_EMPTY_YEAR}</p>
          ) : (
            <>
              <div className="hidden sm:block">
                <TableCard.Root className="ring-1 ring-secondary">
                  <Table aria-label="Lista warsztatów">
                    <Table.Header>
                      <Table.Head id="termin" label={MOJE_WARSZTATY_LIST_TERMIN_HEADER} isRowHeader />
                      <Table.Head id="facility" label={MOJE_WARSZTATY_FACILITY_FILTER_LABEL} />
                      <Table.Head id="model" label={MOJE_WARSZTATY_LIST_MODEL_HEADER} />
                      <Table.Head id="status" label={MOJE_WARSZTATY_LIST_STATUS_HEADER} />
                    </Table.Header>
                    <Table.Body>
                      {data.listRows.map((row) => (
                        <Table.Row key={row.id}>
                          <Table.Cell>
                            <button
                              type="button"
                              className={cx(
                                focusRingClassName,
                                "w-full cursor-pointer rounded text-left font-semibold text-primary underline",
                              )}
                              onClick={() => {
                                openWorkshopDetail(row.id);
                              }}
                            >
                              {row.terminLabel}
                            </button>
                          </Table.Cell>
                          <Table.Cell>{row.facilityName}</Table.Cell>
                          <Table.Cell>{row.modelLabel}</Table.Cell>
                          <Table.Cell>
                            <WorkshopListStatusChip
                              label={row.statusLabel}
                              submitted={row.statusStage === "submitted"}
                            />
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table>
                </TableCard.Root>
              </div>
              <ul className="space-y-3 sm:hidden" aria-label="Lista warsztatów">
                {data.listRows.map((row) => (
                  <li key={row.id}>
                    <button
                      type="button"
                      className={cx(
                        focusRingClassName,
                        "block w-full rounded-lg border border-secondary bg-primary p-4 text-left",
                      )}
                      onClick={() => {
                        openWorkshopDetail(row.id);
                      }}
                    >
                      <p className="font-semibold text-primary">{row.terminLabel}</p>
                      <p className="mt-1 text-sm text-secondary">{row.facilityName}</p>
                      <p className="text-sm text-secondary">{row.modelLabel}</p>
                      <div className="mt-2">
                        <WorkshopListStatusChip
                          label={row.statusLabel}
                          submitted={row.statusStage === "submitted"}
                        />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : (
        <MojeWarsztatyCalendarPanel
          year={data.year}
          calendarMonthYm={data.calendarMonthYm}
          sources={data.calendarSources}
          onSelectWorkshop={openWorkshopDetail}
        />
      )}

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