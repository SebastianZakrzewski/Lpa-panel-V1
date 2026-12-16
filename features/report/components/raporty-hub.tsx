"use client";

import { useRouter } from "next/navigation";

import { AddWorkshopHeaderButton } from "@/features/report/components/add-workshop-header-button";
import {
  MonthTileChip,
} from "@/features/report/components/moje-warsztaty-chips";
import {
  formatWorkshopChildrenTileSummary,
  monthTileChipLabel,
} from "@/features/report/domain/moje-warsztaty-months";
import {
  buildMonthEditorHref,
  buildRaportyHubHref,
  monthTileQueryValue,
} from "@/features/report/domain/moje-warsztaty-routing";
import {
  ADD_WORKSHOP_LABEL,
  EDIT_WORKSHOP_LABEL,
  RAPORTY_PAGE_SUBTITLE,
  RAPORTY_PAGE_TITLE,
  RAPORTY_YEAR_LABEL,
  MOJE_WARSZTATY_FUTURE_MONTH,
  SUBMIT_MONTH_BUTTON_LABEL,
  ZERO_MONTHLY_ACTION_LABEL,
} from "@/features/report/domain/report-messages";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { Button } from "@/components/base/buttons/button";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  data: MojeWarsztatyHubData;
  reportByMonth: Map<string, { status?: string; kind?: string | null }>;
};

function hubHref(
  data: MojeWarsztatyHubData,
  patch: { year?: number; monthTile?: string | null },
): string {
  return buildRaportyHubHref({
    year: patch.year ?? data.year,
    monthTile:
      patch.monthTile !== undefined ? patch.monthTile : data.selectedMonthIso,
  });
}

export function RaportyHub({ data, reportByMonth }: Props) {
  const router = useRouter();
  const panel = data.selectedPanel;

  function pushHref(href: string) {
    router.push(href);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-display-xs font-semibold text-primary">{RAPORTY_PAGE_TITLE}</h1>
          <p className="mt-1 text-md text-secondary">{RAPORTY_PAGE_SUBTITLE}</p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end lg:justify-end">
          <label className="grid min-w-[7rem] gap-1 text-sm font-semibold">
            {RAPORTY_YEAR_LABEL}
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
              aria-current={selected && clickable ? "true" : undefined}
              className={cx(
                focusRingClassName,
                "flex min-h-24 flex-col items-start gap-1.5 rounded-lg border p-3 text-left text-sm",
                clickable ? "cursor-pointer bg-primary" : "cursor-not-allowed bg-primary opacity-45",
                selected && clickable && "border-brand bg-[#FFFDF2] ring-2 ring-inset ring-brand",
                !selected && clickable && "border-secondary",
              )}
              onClick={() => {
                if (clickable) {
                  pushHref(hubHref(data, { monthTile: tile.monthIso }));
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