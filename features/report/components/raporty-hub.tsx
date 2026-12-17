"use client";

import { useRouter } from "next/navigation";
import { Calendar } from "@untitledui/icons";

import { AddWorkshopHeaderButton } from "@/features/report/components/add-workshop-header-button";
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
  TrainerHubEmptyState,
  TrainerHubListFrame,
} from "@/features/report/components/trainer-hub-empty-state";
import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
  TRAINER_HUB_UI_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import {
  ADD_WORKSHOP_LABEL,
  EDIT_WORKSHOP_LABEL,
  RAPORTY_MONTH_EMPTY,
  RAPORTY_MONTH_EMPTY_HINT,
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
import { TrainerHubFilterSelect } from "@/features/report/components/trainer-hub-filter-controls";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type MonthPanel = NonNullable<MojeWarsztatyHubData["selectedPanel"]>;

function MonthPanelActions({ panel }: { panel: MonthPanel }) {
  return (
    <>
      {panel.openForAdd && (
        <Button
          href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso), {
            newWorkshop: true,
          })}
          color="secondary"
          className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
        >
          {`+ ${ADD_WORKSHOP_LABEL}`}
        </Button>
      )}
      {panel.workshopCount === 0 && panel.openForAdd && (
        <Button
          href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso))}
          color="secondary"
          className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
        >
          {ZERO_MONTHLY_ACTION_LABEL}
        </Button>
      )}
      <Button
        href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso))}
        className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}
      >
        {SUBMIT_MONTH_BUTTON_LABEL}
      </Button>
    </>
  );
}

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
    router.push(href, { scroll: false });
  }

  return (
    <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <TrainerHubPromoBanner
        headingId="raporty-promo-heading"
        title={RAPORTY_PAGE_TITLE}
        tagline={TRAINER_HUB_PROMO_TAGLINE}
        desktopArtSrc="/images/raporty/raporty.png"
        mobileArtSrc="/images/raporty/raporty.png"
        mobileArtObjectClassName="object-cover object-center"
        size="compact"
      />

      <section aria-labelledby="raporty-year-controls">
        <h2 id="raporty-year-controls" className="sr-only">
          {RAPORTY_YEAR_LABEL}
        </h2>
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <AddWorkshopHeaderButton openMonths={data.openMonthsForPicker} />
          <TrainerHubFilterSelect
            label={RAPORTY_YEAR_LABEL}
            value={String(data.year)}
            options={data.yearOptions.map((year) => ({
              value: String(year),
              label: String(year),
            }))}
            onChange={(value) => {
              pushHref(hubHref(data, { year: Number.parseInt(value, 10) }));
            }}
          />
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
          const meta = [
            tile.inObligation && !tile.isFuture ? chip : null,
            tile.isFuture ? MOJE_WARSZTATY_FUTURE_MONTH : null,
            counter,
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <button
              key={tile.monthIso}
              type="button"
              disabled={!clickable}
              aria-pressed={selected}
              className={cx(
                focusRingClassName,
                "flex min-h-[4.75rem] flex-col items-start gap-0.5 rounded-lg border p-3 text-left",
                clickable
                  ? "cursor-pointer transition-colors duration-200"
                  : "cursor-not-allowed opacity-45",
                selected && clickable
                  ? "border-black/10 bg-white"
                  : "border-transparent bg-[#f7f7f7]",
                clickable && !selected && "hover:bg-[#f1f1f1]",
              )}
              onClick={() => {
                if (clickable) {
                  pushHref(hubHref(data, { monthTile: tile.monthIso }));
                }
              }}
            >
              <span className={cx("font-medium text-primary", TRAINER_HUB_UI_TEXT_CLASS)}>
                {tile.monthShortLabel}
              </span>
              {meta ? <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{meta}</span> : null}
            </button>
          );
        })}
      </div>

      {panel && (
        <section aria-labelledby="month-panel-title">
          <h2 id="month-panel-title" className="sr-only">
            {formatPolishMonthTitle(panel.monthIso)}
          </h2>
          <TrainerHubListFrame>
            {panel.workshopCount === 0 && panel.stage !== "submitted" ? (
              <TrainerHubEmptyState
                icon={Calendar}
                title={RAPORTY_MONTH_EMPTY}
                description={RAPORTY_MONTH_EMPTY_HINT}
                action={<MonthPanelActions panel={panel} />}
              />
            ) : (
              <>
                <div className="border-b border-black/10 px-4 py-3">
                  <p className="text-[15px] font-medium tracking-[-0.01em] text-primary">
                    {formatPolishMonthTitle(panel.monthIso)}
                  </p>
                  <p className={cx("mt-0.5", TRAINER_HUB_MUTED_TEXT_CLASS)}>
                    {[
                      formatWorkshopChildrenTileSummary(panel.workshopCount, panel.childrenSum),
                      monthTileChipLabel(panel.stage, panel.reportKind),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <ul className="divide-y divide-black/10">
                  {panel.workshops.map((workshop) => (
                    <li
                      key={workshop.id}
                      className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p className={cx("font-medium text-primary", TRAINER_HUB_UI_TEXT_CLASS)}>
                        {workshop.label} — {workshop.terminLabel} · {workshop.facilityName} ·{" "}
                        {workshop.modelLabel}
                      </p>
                      <Button
                        href={buildMonthEditorHref(workshop.editorMonthYm)}
                        color="secondary"
                        className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
                      >
                        {EDIT_WORKSHOP_LABEL}
                      </Button>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap justify-center gap-2 border-t border-black/10 px-4 py-4">
                  <MonthPanelActions panel={panel} />
                </div>
              </>
            )}
          </TrainerHubListFrame>
        </section>
      )}
    </div>
  );
}