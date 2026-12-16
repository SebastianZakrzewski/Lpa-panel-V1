"use client";

import { useRouter } from "next/navigation";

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
import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import {
  TRAINER_HUB_BODY_TEXT_CLASS,
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_SURFACE_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import {
  ADD_WORKSHOP_LABEL,
  EDIT_WORKSHOP_LABEL,
  RAPORTY_PAGE_TITLE,
  RAPORTY_YEAR_LABEL,
  MOJE_WARSZTATY_FUTURE_MONTH,
  SUBMIT_MONTH_BUTTON_LABEL,
  TRAINER_HUB_PROMO_TAGLINE,
  ZERO_MONTHLY_ACTION_LABEL,
} from "@/features/report/domain/report-messages";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { Button } from "@/components/base/buttons/button";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  data: MojeWarsztatyHubData;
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

export function RaportyHub({ data }: Props) {
  const router = useRouter();
  const panel = data.selectedPanel;

  function pushHref(href: string) {
    router.push(href);
  }

  const filterSelectClassName = cx(
    focusRingClassName,
    "min-h-11 w-full min-w-0 rounded-lg border border-primary bg-primary px-3",
    TRAINER_HUB_BODY_TEXT_CLASS,
  );

  return (
    <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <TrainerHubPromoBanner
        headingId="raporty-promo-heading"
        title={RAPORTY_PAGE_TITLE}
        tagline={TRAINER_HUB_PROMO_TAGLINE}
        desktopArtSrc="/images/raporty/raporty.png"
        mobileArtSrc="/images/raporty/raporty.png"
        mobileArtObjectClassName="object-cover object-center"
      />

      <section className={TRAINER_HUB_CARD_SURFACE_CLASS} aria-labelledby="raporty-year-controls">
        <h2 id="raporty-year-controls" className="sr-only">
          {RAPORTY_YEAR_LABEL}
        </h2>
        <div className={cx("grid gap-4 sm:max-w-xs", TRAINER_HUB_CARD_PADDING_CLASS)}>
          <label className={cx("grid gap-1 font-semibold", TRAINER_HUB_BODY_TEXT_CLASS)}>
            {RAPORTY_YEAR_LABEL}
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
        </div>
      </section>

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
          className={cx(TRAINER_HUB_CARD_SURFACE_CLASS, TRAINER_HUB_CARD_PADDING_CLASS)}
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