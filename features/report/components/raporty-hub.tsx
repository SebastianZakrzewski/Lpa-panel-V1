"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar } from "@untitledui/icons";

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
import { ListRowDeleteButton } from "@/features/report/components/list-row-delete-button";
import { WorkshopDetailDialog } from "@/features/report/components/workshop-detail-dialog";
import { deleteWorkshopAction } from "@/features/report/actions/delete-workshop-action";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_LIST_HEADER_CELL_CLASS,
  TRAINER_HUB_LIST_HEADER_ROW_CLASS,
  TRAINER_HUB_LIST_PRIMARY_CLASS,
  TRAINER_HUB_LIST_ROW_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
  TRAINER_HUB_UI_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import {
  ADD_WORKSHOP_LABEL,
  RAPORTY_MONTH_EMPTY,
  RAPORTY_MONTH_EMPTY_HINT,
  RAPORTY_PAGE_TITLE,
  RAPORTY_YEAR_LABEL,
  MOJE_WARSZTATY_FUTURE_MONTH,
  SUBMIT_MONTH_BUTTON_LABEL,
  RAPORTY_PAGE_SUBTITLE,
  ZERO_MONTHLY_ACTION_LABEL,
} from "@/features/report/domain/report-messages";
import type { WorkshopDetailView } from "@/features/report/domain/moje-warsztaty-workshop-detail";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { Button } from "@/components/base/buttons/button";
import { TrainerHubFilterSelect } from "@/features/report/components/trainer-hub-filter-controls";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type MonthPanel = NonNullable<MojeWarsztatyHubData["selectedPanel"]>;

const monthActionClassName = "w-full sm:w-auto";

function MonthPanelActions({ panel }: { panel: MonthPanel }) {
  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
      {panel.openForAdd && panel.workshopCount === 0 && (
        <Button
          href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso), {
            newWorkshop: true,
          })}
          color="secondary"
          className={cx(TRAINER_HUB_BUTTON_SECONDARY_CLASS, monthActionClassName)}
        >
          {`+ ${ADD_WORKSHOP_LABEL}`}
        </Button>
      )}
      {!panel.openForAdd && panel.workshopCount === 0 && (
        <Button
          isDisabled
          aria-disabled="true"
          color="secondary"
          className={cx(TRAINER_HUB_BUTTON_SECONDARY_CLASS, monthActionClassName)}
          data-testid="add-workshop-disabled-pill"
        >
          {`+ ${ADD_WORKSHOP_LABEL}`}
        </Button>
      )}
      {panel.workshopCount === 0 && panel.openForAdd && (
        <Button
          href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso))}
          color="secondary"
          className={cx(TRAINER_HUB_BUTTON_SECONDARY_CLASS, monthActionClassName)}
        >
          {ZERO_MONTHLY_ACTION_LABEL}
        </Button>
      )}
      <Button
        href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso))}
        color="primary"
        className={cx(TRAINER_HUB_BUTTON_PRIMARY_CLASS, monthActionClassName)}
      >
        {SUBMIT_MONTH_BUTTON_LABEL}
      </Button>
    </div>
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
  const [openWorkshop, setOpenWorkshop] = useState<WorkshopDetailView | null>(null);

  function pushHref(href: string) {
    router.push(href, { scroll: false });
  }

  return (
    <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <TrainerHubPromoBanner
        headingId="raporty-promo-heading"
        title={RAPORTY_PAGE_TITLE}
        tagline={RAPORTY_PAGE_SUBTITLE}
        desktopArtSrc="/images/raporty/raporty.webp"
        mobileArtSrc="/images/raporty/raporty.webp"
        size="compact"
        actions={
          panel && panel.workshopCount > 0 ? (
            panel.openForAdd ? (
              <Button
                href={buildMonthEditorHref(monthTileQueryValue(panel.monthIso), {
                  newWorkshop: true,
                })}
                color="secondary"
                className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
              >
                {`+ ${ADD_WORKSHOP_LABEL}`}
              </Button>
            ) : (
              <Button
                isDisabled
                aria-disabled="true"
                color="secondary"
                className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
                data-testid="add-workshop-disabled-pill"
              >
                {`+ ${ADD_WORKSHOP_LABEL}`}
              </Button>
            )
          ) : null
        }
      />

      <section aria-labelledby="raporty-year-controls">
        <h2 id="raporty-year-controls" className="sr-only">
          {RAPORTY_YEAR_LABEL}
        </h2>
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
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
                <div
                  className={cx(
                    TRAINER_HUB_LIST_HEADER_ROW_CLASS,
                    "sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)]",
                  )}
                  aria-hidden
                >
                  <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>Warsztat</span>
                  <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>Placówka</span>
                  <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>Termin</span>
                </div>
                <p className={cx("px-4 py-2 sm:px-6", TRAINER_HUB_MUTED_TEXT_CLASS)}>
                  {[
                    formatPolishMonthTitle(panel.monthIso),
                    formatWorkshopChildrenTileSummary(panel.workshopCount, panel.childrenSum),
                    monthTileChipLabel(panel.stage, panel.reportKind),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <ul className="divide-y divide-black/10" aria-label="Warsztaty w miesiącu">
                  {panel.workshops.map((workshop) => (
                    <li key={workshop.id} className="relative">
                      <button
                        type="button"
                        className={cx(
                          focusRingClassName,
                          TRAINER_HUB_LIST_ROW_CLASS,
                          "w-full pr-12 text-left text-primary sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)]",
                        )}
                        onClick={() => {
                          setOpenWorkshop(workshop.detail);
                        }}
                      >
                        <span className={TRAINER_HUB_LIST_PRIMARY_CLASS}>
                          {workshop.label}
                          <span className="ms-2 font-normal text-tertiary">{workshop.modelLabel}</span>
                        </span>
                        <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{workshop.facilityName}</span>
                        <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{workshop.terminLabel}</span>
                      </button>
                      {panel.stage !== "submitted" ? (
                        <span className="absolute inset-y-0 right-2 flex items-center">
                          <ListRowDeleteButton
                            label={`Usuń ${workshop.label}`}
                            onDelete={async () => {
                              const result = await deleteWorkshopAction({ workshopId: workshop.id });
                              if (result.ok) {
                                if (openWorkshop?.id === workshop.id) {
                                  setOpenWorkshop(null);
                                }
                                router.refresh();
                              }
                            }}
                          />
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                <div className="border-t border-black/10 px-4 py-4">
                  <MonthPanelActions panel={panel} />
                </div>
              </>
            )}
          </TrainerHubListFrame>
        </section>
      )}
      <WorkshopDetailDialog
        detail={openWorkshop}
        onOpenChange={(open) => {
          if (!open) {
            setOpenWorkshop(null);
          }
        }}
      />
    </div>
  );
}