"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AddWorkshopHeaderButton } from "@/features/report/components/add-workshop-header-button";
import {
  MonthTileChip,
  WorkshopListStatusChip,
} from "@/features/report/components/moje-warsztaty-chips";
import {
  formatWorkshopChildrenTileSummary,
  monthTileChipLabel,
} from "@/features/report/domain/moje-warsztaty-months";
import {
  buildMojeWarsztatyHubHref,
  buildMonthEditorHref,
  monthTileQueryValue,
} from "@/features/report/domain/moje-warsztaty-routing";
import {
  ADD_WORKSHOP_LABEL,
  EDIT_WORKSHOP_LABEL,
  MOJE_WARSZTATY_ALL_FACILITIES,
  MOJE_WARSZTATY_EMPTY_YEAR,
  MOJE_WARSZTATY_FACILITY_FILTER_LABEL,
  MOJE_WARSZTATY_FUTURE_MONTH,
  MOJE_WARSZTATY_PAGE_SUBTITLE,
  MOJE_WARSZTATY_PAGE_TITLE,
  MOJE_WARSZTATY_TAB_LIST,
  MOJE_WARSZTATY_TAB_MONTH,
  MOJE_WARSZTATY_YEAR_LABEL,
  SUBMIT_MONTH_BUTTON_LABEL,
  ZERO_MONTHLY_ACTION_LABEL,
} from "@/features/report/domain/report-messages";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { Button } from "@/components/base/buttons/button";
import { Table, TableCard } from "@/components/application/table/table";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  data: MojeWarsztatyHubData;
  reportByMonth: Map<string, { status?: string; kind?: string | null }>;
};

function hubHref(data: MojeWarsztatyHubData, patch: {
  tab?: MojeWarsztatyHubData["tab"];
  year?: number;
  monthTile?: string | null;
  facilityId?: string | null;
}): string {
  return buildMojeWarsztatyHubHref({
    tab: patch.tab ?? data.tab,
    year: patch.year ?? data.year,
    monthTile: patch.monthTile !== undefined ? patch.monthTile : data.selectedMonthIso,
    facilityId:
      patch.facilityId !== undefined ? patch.facilityId : data.facilityFilter,
  });
}

export function MojeWarsztatyHub({ data, reportByMonth }: Props) {
  const router = useRouter();

  function pushHref(href: string) {
    router.push(href);
  }

  const tabLinkClass = (active: boolean) =>
    cx(
      focusRingClassName,
      "px-4 py-2.5 text-sm font-semibold no-underline",
      active && "bg-secondary shadow-[inset_0_-2px_0_0_var(--color-brand-solid)]",
    );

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
            <Link
              href={hubHref(data, { tab: "month" })}
              role="tab"
              aria-selected={data.tab === "month"}
              aria-current={data.tab === "month" ? "true" : undefined}
              className={tabLinkClass(data.tab === "month")}
            >
              {MOJE_WARSZTATY_TAB_MONTH}
            </Link>
            <Link
              href={hubHref(data, { tab: "list" })}
              role="tab"
              aria-selected={data.tab === "list"}
              aria-current={data.tab === "list" ? "true" : undefined}
              className={tabLinkClass(data.tab === "list")}
            >
              {MOJE_WARSZTATY_TAB_LIST}
            </Link>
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
          />
        </div>
      </header>

      {data.tab === "month" ? (
        <MonthTab data={data} pushHref={pushHref} />
      ) : (
        <ListTab data={data} pushHref={pushHref} />
      )}
    </div>
  );
}

function MonthTab({
  data,
  pushHref,
}: {
  data: MojeWarsztatyHubData;
  pushHref: (href: string) => void;
}) {
  const panel = data.selectedPanel;

  return (
  <div className="space-y-6">
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        aria-label={`Miesiące ${data.year}`}
      >
        {data.monthTiles.map((tile) => {
          const selected = data.selectedMonthIso === tile.monthIso;
          const clickable = tile.inObligation && !tile.isFuture;
          const counter = formatWorkshopChildrenTileSummary(
            tile.workshopCount,
            tile.childrenSum,
          );
          const chip = monthTileChipLabel(tile.stage, tile.reportKind);
          return (
            <button
              key={tile.monthIso}
              type="button"
              disabled={!clickable}
              aria-pressed={selected}
              className={cx(
                focusRingClassName,
                "flex min-h-24 flex-col items-start gap-1.5 rounded-lg border p-3 text-left text-sm",
                clickable ? "cursor-pointer bg-primary" : "cursor-not-allowed bg-primary opacity-45",
                selected && clickable && "border-brand bg-[#FFFDF2] ring-2 ring-inset ring-brand",
                !selected && clickable && "border-secondary",
              )}
              onClick={() => {
                if (clickable) {
                  pushHref(
                    hubHref(data, {
                      tab: "month",
                      monthTile: tile.monthIso,
                    }),
                  );
                }
              }}
            >
              <strong>{tile.monthShortLabel}</strong>
              {tile.inObligation && !tile.isFuture && <MonthTileChip label={chip} variant={chip} />}
              {tile.isFuture && (
                <span className="text-xs text-secondary">{MOJE_WARSZTATY_FUTURE_MONTH}</span>
              )}
              {counter && <span className="text-xs text-secondary">{counter}</span>}
            </button>
          );
        })}
      </div>

      {panel && (
        <section
          className="rounded-lg border border-secondary bg-secondary p-5"
          aria-labelledby="month-panel-title"
        >
          <h2 id="month-panel-title" className="text-lg font-semibold text-primary">
            {formatPolishMonthTitle(panel.monthIso)}
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-secondary">
            {formatWorkshopChildrenTileSummary(panel.workshopCount, panel.childrenSum) && (
              <span>
                {formatWorkshopChildrenTileSummary(panel.workshopCount, panel.childrenSum)}
              </span>
            )}
            <MonthTileChip
              label={monthTileChipLabel(panel.stage, panel.reportKind)}
              variant={monthTileChipLabel(panel.stage, panel.reportKind)}
            />
          </div>

          {panel.workshopCount === 0 && panel.stage !== "submitted" && (
            <p className="mt-4 text-sm text-secondary">Brak wierszy warsztatów.</p>
          )}

          <ul className="mt-4 divide-y divide-secondary">
            {panel.workshops.map((workshop) => (
              <li
                key={workshop.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="text-sm">
                  <p className="font-semibold text-primary">
                    {workshop.label} — {workshop.terminLabel} · {workshop.facilityName} ·{" "}
                    {workshop.modelLabel}
                  </p>
                </div>
                <Button
                  href={buildMonthEditorHref(workshop.editorMonthYm)}
                  color="secondary"
                  size="sm"
                >
                  {EDIT_WORKSHOP_LABEL}
                </Button>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-3">
            {panel.openForAdd && (
              <Button
                href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso), {
                  newWorkshop: true,
                })}
                color="secondary"
              >
                {`+ ${ADD_WORKSHOP_LABEL}`}
              </Button>
            )}
            {panel.workshopCount === 0 && panel.openForAdd && (
              <Button
                href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso))}
                color="secondary"
              >
                {ZERO_MONTHLY_ACTION_LABEL}
              </Button>
            )}
            <Button href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso))}>
              {SUBMIT_MONTH_BUTTON_LABEL}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}

function ListTab({
  data,
  pushHref,
}: {
  data: MojeWarsztatyHubData;
  pushHref: (href: string) => void;
}) {
  return (
    <div className="space-y-4">
      <label className="grid max-w-md gap-1 text-sm font-semibold">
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
                tab: "list",
                facilityId: value === "" ? null : value,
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

      {data.listRows.length === 0 ? (
        <p role="status">{MOJE_WARSZTATY_EMPTY_YEAR}</p>
      ) : (
        <>
          <div className="hidden sm:block">
            <TableCard.Root className="ring-1 ring-secondary">
              <Table aria-label="Lista warsztatów">
                <Table.Header>
                  <Table.Head id="month" label="Miesiąc raportu" isRowHeader />
                  <Table.Head id="facility" label="Placówka" />
                  <Table.Head id="from" label="Data od" />
                  <Table.Head id="to" label="Data do" />
                  <Table.Head id="status" label="Status" />
                </Table.Header>
                <Table.Body>
                  {data.listRows.map((row) => (
                    <Table.Row key={row.id}>
                      <Table.Cell>
                        <Link
                          href={buildMonthEditorHref(row.editorMonthYm)}
                          className={cx(
                            focusRingClassName,
                            "font-semibold text-primary underline",
                          )}
                        >
                          {row.reportMonthLabel}
                        </Link>
                      </Table.Cell>
                      <Table.Cell>{row.facilityName}</Table.Cell>
                      <Table.Cell>{row.dateFromLabel}</Table.Cell>
                      <Table.Cell>{row.dateToLabel}</Table.Cell>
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
                <Link
                  href={buildMonthEditorHref(row.editorMonthYm)}
                  className={cx(
                    focusRingClassName,
                    "block rounded-lg border border-secondary bg-primary p-4 no-underline",
                  )}
                >
                  <p className="font-semibold text-primary">{row.reportMonthLabel}</p>
                  <p className="mt-1 text-sm text-secondary">{row.facilityName}</p>
                  <p className="text-sm text-secondary">
                    {row.dateFromLabel} – {row.dateToLabel}
                  </p>
                  <SelectionChipRow statusLabel={row.statusLabel} submitted={row.statusStage === "submitted"} />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function SelectionChipRow({
  statusLabel,
  submitted,
}: {
  statusLabel: string;
  submitted: boolean;
}) {
  return (
    <div className="mt-2">
      <WorkshopListStatusChip label={statusLabel} submitted={submitted} />
    </div>
  );
}