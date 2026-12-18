"use client";

import Image from "next/image";
import Link from "next/link";

import { TrainerHubResponsiveHeroImage } from "@/features/report/components/trainer-hub-responsive-hero-image";
import { useRouter } from "next/navigation";

import {
  AlertCircle,
  ChevronRight,
  File05,
  MarkerPin01,
} from "@untitledui/icons";

import { Button } from "@/components/base/buttons/button";
import { RibbonFieldGradient } from "@/components/ui/ribbon-field-gradient";
import {
  formatPulpitFeaturedSummary,
  formatPulpitFieldGapLead,
  pulpitCountUnit,
  PULPIT_INCOMPLETE_CHIP_LABEL,
  resolvePulpitHeroArt,
  type PulpitFeaturedReport,
  type PulpitGapRow,
  type PulpitSidebarWorkshop,
} from "@/features/report/domain/pulpit";
import { buildMojeWarsztatyHubHref } from "@/features/report/domain/moje-warsztaty-routing";
import {
  MOJE_WARSZTATY_YEAR_LABEL,
  PULPIT_EARLIER_MONTHS_LABEL,
  PULPIT_FACILITY_GAP_HINT,
  PULPIT_GAPS_EMPTY,
  PULPIT_GAPS_HEADING,
  PULPIT_KPI_CHILDREN,
  PULPIT_KPI_CHILDREN_UNIT,
  PULPIT_KPI_FACILITIES,
  PULPIT_KPI_FACILITIES_UNIT,
  PULPIT_KPI_WORKSHOPS,
  PULPIT_KPI_WORKSHOPS_UNIT,
  PULPIT_MONTHLY_REPORT_LABEL,
  PULPIT_OPEN_REPORT_LABEL,
  PULPIT_PAGE_TITLE,
  PULPIT_PROMO_TAGLINE,
  PULPIT_WORKSHOPS_EMPTY,
  PULPIT_WORKSHOPS_SEE_ALL,
  PULPIT_WORKSHOPS_SIDEBAR_TITLE,
  PULPIT_WORKSHOPS_TODAY,
  PULPIT_YEAR_SUMMARY_HEADING,
  STAGE_OPEN_CHIP,
} from "@/features/report/domain/report-messages";
import { TrainerHubFilterSelect } from "@/features/report/components/trainer-hub-filter-controls";
import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import {
  TRAINER_HUB_BODY_TEXT_CLASS,
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_RADIUS_CLASS,
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
  TRAINER_HUB_SECTION_TITLE_CLASS,
  TRAINER_HUB_UI_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import type { PulpitPageData } from "@/features/report/server/load-pulpit";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { cx } from "@/utils/cx";

type Props = {
  data: PulpitPageData;
};

function buildPulpitHref(year: number): string {
  const params = new URLSearchParams({ year: String(year) });
  return `/pulpit?${params.toString()}`;
}

function gapRowMonthIso(row: PulpitGapRow): string | null {
  if (row.kind === "facility") {
    return null;
  }
  return row.monthIso;
}

/** Claude window fill sampled from the model card (#f7f7f7), used on every Pulpit surface. */
const PULPIT_WINDOW_BG_CLASS = "bg-[#f7f7f7]";

const pulpitCardClassName = cx(
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_RADIUS_CLASS,
  PULPIT_WINDOW_BG_CLASS,
);

/** Fades month illustration into the white report card — narrow band so more art stays visible. */
const pulpitMonthHeroArtFadeClassName =
  "bg-linear-to-r from-primary from-[2%] via-primary/45 via-[18%] to-transparent to-[42%]";
const pulpitMonthHeroArtFadeMobileClassName =
  "bg-linear-to-t from-primary from-[8%] via-primary/35 via-[28%] to-transparent";
const pulpitMonthHeroArtObjectClassName = "object-cover object-[58%_50%]";

const pulpitWorkshopsWindowArtSrc = "/images/pulpit/warsztat-window-2.webp";
const pulpitChildrenWindowArtSrc = "/images/pulpit/dzieci-window.webp";
const pulpitFacilitiesWindowArtSrc = "/images/pulpit/placowki-window.webp";

/** Claude model card: art flush to the top edge, 12 px radius, shared Pulpit window fill. */
const pulpitClaudeWindowClassName = cx(
  "flex h-full flex-col overflow-hidden rounded-xl shadow-none",
  PULPIT_WINDOW_BG_CLASS,
);

function PulpitKpiArtWindow({
  artSrc,
  label,
  value,
  unit,
}: {
  artSrc: string;
  label: string;
  value: number;
  unit: string;
}) {
  return (
    <div className={pulpitClaudeWindowClassName}>
      <div className="relative h-[6.75rem] w-full shrink-0 overflow-hidden">
        <Image
          src={artSrc}
          alt=""
          fill
          loading="lazy"
          sizes="(max-width: 640px) 100vw, 480px"
          className="object-cover object-center"
        />
      </div>
      <div className="px-4 py-3.5">
        <dt className="text-[15px] font-semibold text-primary">{label}</dt>
        <dd className="mt-1 text-display-xs font-semibold text-primary tabular-nums">
          {value}{" "}
          <span className="text-md font-medium text-tertiary">{unit}</span>
        </dd>
      </div>
    </div>
  );
}

function gapRowIconClass(row: PulpitGapRow): string {
  if (row.kind === "facility") {
    return "text-utility-blue-600 bg-utility-blue-50";
  }
  if (row.kind === "month-missing") {
    return "text-error-600 bg-error-50";
  }
  return "text-warning-600 bg-warning-50";
}

function GapRowIcon({ row }: { row: PulpitGapRow }) {
  const iconClassName = "size-5";
  if (row.kind === "facility") {
    return <MarkerPin01 className={iconClassName} aria-hidden />;
  }
  if (row.kind === "month-missing") {
    return <AlertCircle className={iconClassName} aria-hidden />;
  }
  return <File05 className={iconClassName} aria-hidden />;
}

function GapRowLink({ row }: { row: PulpitGapRow }) {
  const monthIso = gapRowMonthIso(row);

  return (
    <Link
      href={row.href}
      className={cx(
        focusRingClassName,
        "flex items-center gap-3 px-4 py-3 no-underline hover:bg-[#f7f7f7]",
      )}
    >
      <span
        className={cx(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          gapRowIconClass(row),
        )}
      >
        <GapRowIcon row={row} />
      </span>
      <span className="min-w-0 flex-1">
        {monthIso && row.kind === "draft-fields" ? (
          <>
            <span className={cx("block font-medium text-primary", TRAINER_HUB_UI_TEXT_CLASS)}>
              {formatPolishMonthTitle(monthIso)} · {STAGE_OPEN_CHIP}
            </span>
            <span className={cx("mt-0.5 block", TRAINER_HUB_MUTED_TEXT_CLASS)}>
              {formatPulpitFieldGapLead(row.fieldLabels)}
              <span className="sr-only"> {row.primaryText}</span>
            </span>
          </>
        ) : monthIso && (row.kind === "month-missing" || row.kind === "month-draft") ? (
          <span className={cx("block font-medium text-primary", TRAINER_HUB_UI_TEXT_CLASS)}>
            {row.primaryText}
          </span>
        ) : row.kind === "facility" ? (
          <>
            <span className={cx("block font-medium text-primary", TRAINER_HUB_UI_TEXT_CLASS)}>
              {row.primaryText}
            </span>
            <span className={cx("mt-0.5 block", TRAINER_HUB_MUTED_TEXT_CLASS)}>
              {PULPIT_FACILITY_GAP_HINT}
            </span>
          </>
        ) : (
          <span className={cx("block font-medium text-primary", TRAINER_HUB_UI_TEXT_CLASS)}>
            {row.primaryText}
          </span>
        )}
      </span>
      <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden />
    </Link>
  );
}

function FeaturedReportCardCopy({
  featured,
  featuredSummary,
}: {
  featured: PulpitFeaturedReport;
  featuredSummary: string | null;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs font-semibold tracking-widest text-tertiary uppercase">
          {PULPIT_MONTHLY_REPORT_LABEL}
        </p>
        <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-secondary shadow-xs ring-1 ring-secondary">
          {featured.statusLabel}
        </span>
      </div>
      <p className="text-display-sm font-semibold text-primary">
        {formatPolishMonthTitle(featured.monthIso)}
      </p>
      {featuredSummary ? (
        <p className={cx("font-medium text-secondary", TRAINER_HUB_BODY_TEXT_CLASS)}>
          {featuredSummary}
        </p>
      ) : null}
    </>
  );
}

function SidebarWorkshopRow({ workshop }: { workshop: PulpitSidebarWorkshop }) {
  return (
    <Link
      href={workshop.href}
      className={cx(
        focusRingClassName,
        "flex items-start gap-3 rounded-xl px-2 py-3 no-underline hover:bg-secondary",
      )}
    >
      <div className="w-14 shrink-0 text-center">
        <p className="text-xs font-bold tracking-wide text-tertiary">{workshop.dayChip}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-primary">{workshop.facilityName}</p>
        <p className="text-sm text-secondary">
          {workshop.locationLine}
          {workshop.childrenLine ? ` · ${workshop.childrenLine}` : null}
        </p>
      </div>
      {workshop.isToday ? (
        <span className="shrink-0 rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-semibold text-success-700">
          {PULPIT_WORKSHOPS_TODAY}
        </span>
      ) : null}
    </Link>
  );
}

export function PulpitPanel({ data }: Props) {
  const router = useRouter();
  const featured = data.featuredReport;
  const featuredSummary =
    data.featuredMonthCounts != null
      ? formatPulpitFeaturedSummary(data.featuredMonthCounts)
      : null;
  const featuredHeroArt =
    featured != null ? resolvePulpitHeroArt(featured.monthIso) : null;

  const monthsWithFieldGaps = new Set(
    data.gapRows.flatMap((row) => (row.kind === "draft-fields" ? [row.monthIso] : [])),
  );
  const gapRows = data.gapRows.filter(
    (row) => !(row.kind === "month-draft" && monthsWithFieldGaps.has(row.monthIso)),
  );
  const currentGapRows = gapRows.filter(
    (row) => row.kind !== "month-missing" || row.monthIso === featured?.monthIso,
  );
  const earlierMissingRows = gapRows.filter(
    (row) => row.kind === "month-missing" && row.monthIso !== featured?.monthIso,
  );
  const gapBadgeCount = currentGapRows.length + earlierMissingRows.length;

  return (
    <section className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <TrainerHubPromoBanner
        headingId="pulpit-promo-heading"
        title={PULPIT_PAGE_TITLE}
        tagline={PULPIT_PROMO_TAGLINE}
        size="compact"
        desktopArtSrc="/images/pulpit/pulpit.webp"
        desktopArtObjectClassName="object-cover object-center -scale-x-100"
        mobileArtSrc="/images/pulpit/pulpit-mobile.webp"
        mobileArtObjectClassName="object-cover object-center -scale-x-100"
      />

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-2xl font-bold text-primary">{data.greeting}</p>
          <p className={cx("text-secondary", TRAINER_HUB_BODY_TEXT_CLASS)}>{data.todayLine}</p>
        </div>
        {featured ? (
          <Button href={featured.actionHref} className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}>
            {PULPIT_OPEN_REPORT_LABEL}
          </Button>
        ) : null}
      </header>

      {featured ? (
        <div
          className={cx(
            "relative overflow-hidden",
            TRAINER_HUB_CARD_RADIUS_CLASS,
            PULPIT_WINDOW_BG_CLASS,
          )}
        >
          {featuredHeroArt ? (
            <>
              <TrainerHubResponsiveHeroImage
                desktopSrc={featuredHeroArt.src}
                mobileSrc={featuredHeroArt.src}
                desktopClassName={pulpitMonthHeroArtObjectClassName}
                mobileClassName={pulpitMonthHeroArtObjectClassName}
                desktopSizes="(min-width: 768px) 60vw, 100vw"
                mobileSizes="100vw"
              />
              <div
                className={cx(
                  "pointer-events-none absolute inset-0 md:hidden",
                  pulpitMonthHeroArtFadeMobileClassName,
                )}
                aria-hidden
              />
              <div
                className={cx(
                  "pointer-events-none absolute inset-0 hidden md:block",
                  pulpitMonthHeroArtFadeClassName,
                )}
                aria-hidden
              />
              <div className="relative flex min-h-40 flex-col md:grid md:min-h-44 md:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)]">
                <div
                  className="relative aspect-[4/3] w-full shrink-0 sm:aspect-[5/3] md:hidden"
                  aria-hidden
                />
                <div
                  className={cx(
                    "relative z-10 flex flex-col justify-center gap-4",
                    TRAINER_HUB_CARD_PADDING_CLASS,
                  )}
                >
                  <FeaturedReportCardCopy
                    featured={featured}
                    featuredSummary={featuredSummary}
                  />
                </div>
                <div className="relative hidden min-h-44 md:block" aria-hidden />
              </div>
            </>
          ) : (
            <>
              <div className="absolute inset-0 min-h-40" aria-hidden>
                <RibbonFieldGradient />
              </div>
              <div
                className={cx(
                  "relative z-10 flex min-h-40 flex-col justify-center gap-4",
                  TRAINER_HUB_CARD_PADDING_CLASS,
                )}
              >
                <FeaturedReportCardCopy
                  featured={featured}
                  featuredSummary={featuredSummary}
                />
              </div>
            </>
          )}
        </div>
      ) : null}

      <section aria-labelledby="pulpit-year-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <h2 id="pulpit-year-heading" className={TRAINER_HUB_SECTION_TITLE_CLASS}>
            {PULPIT_YEAR_SUMMARY_HEADING}
          </h2>
          <TrainerHubFilterSelect
            label={MOJE_WARSZTATY_YEAR_LABEL}
            value={String(data.year)}
            options={data.yearOptions.map((year) => ({
              value: String(year),
              label: String(year),
            }))}
            onChange={(value) => {
              router.push(buildPulpitHref(Number.parseInt(value, 10)));
            }}
          />
        </div>
        <dl className="grid items-stretch gap-4 sm:grid-cols-3">
          <PulpitKpiArtWindow
            artSrc={pulpitWorkshopsWindowArtSrc}
            label={PULPIT_KPI_WORKSHOPS}
            value={data.counts.workshops}
            unit={pulpitCountUnit(
              data.counts.workshops,
              "warsztat",
              "warsztaty",
              PULPIT_KPI_WORKSHOPS_UNIT,
            )}
          />
          <PulpitKpiArtWindow
            artSrc={pulpitChildrenWindowArtSrc}
            label={PULPIT_KPI_CHILDREN}
            value={data.counts.children}
            unit={pulpitCountUnit(
              data.counts.children,
              "dziecko",
              "dzieci",
              PULPIT_KPI_CHILDREN_UNIT,
            )}
          />
          <PulpitKpiArtWindow
            artSrc={pulpitFacilitiesWindowArtSrc}
            label={PULPIT_KPI_FACILITIES}
            value={data.counts.facilities}
            unit={pulpitCountUnit(
              data.counts.facilities,
              "placówka",
              "placówki",
              PULPIT_KPI_FACILITIES_UNIT,
            )}
          />
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <section aria-labelledby="pulpit-gaps-heading" className={pulpitCardClassName}>
          <div className="mb-3 flex items-center gap-2">
            <h2 id="pulpit-gaps-heading" className={TRAINER_HUB_SECTION_TITLE_CLASS}>
              {PULPIT_GAPS_HEADING}
            </h2>
            {gapBadgeCount > 0 ? (
              <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-[#F8B322] px-2 py-0.5 text-[12px] font-medium leading-5 text-primary">
                {gapBadgeCount}
              </span>
            ) : null}
          </div>
          {gapRows.length === 0 ? (
            <p className={TRAINER_HUB_MUTED_TEXT_CLASS} role="status">
              {PULPIT_GAPS_EMPTY}
            </p>
          ) : (
            <div className="space-y-3">
              {currentGapRows.length > 0 ? (
                <ul className="-mx-2 divide-y divide-secondary">
                  {currentGapRows.map((row) => (
                    <li key={row.id}>
                      <GapRowLink row={row} />
                    </li>
                  ))}
                </ul>
              ) : null}
              {earlierMissingRows.length > 0 ? (
                <details className="-mx-2">
                  <summary
                    className={cx(
                      focusRingClassName,
                      "cursor-pointer px-2 py-2 font-medium text-tertiary",
                      TRAINER_HUB_UI_TEXT_CLASS,
                    )}
                  >
                    {PULPIT_EARLIER_MONTHS_LABEL} ({earlierMissingRows.length})
                  </summary>
                  <ul className="divide-y divide-secondary border-t border-secondary">
                    {earlierMissingRows.map((row) => (
                      <li key={row.id}>
                        <GapRowLink row={row} />
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </div>
          )}
        </section>

        <section aria-labelledby="pulpit-workshops-heading" className={pulpitCardClassName}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="pulpit-workshops-heading" className="text-lg font-semibold text-primary">
              {PULPIT_WORKSHOPS_SIDEBAR_TITLE}
            </h2>
            <Link
              href={buildMojeWarsztatyHubHref({ year: data.year, tab: "list" })}
              className={cx(
                focusRingClassName,
                TRAINER_HUB_UI_TEXT_CLASS,
                "font-medium text-[#F8B322] no-underline hover:text-[#DF9418]",
              )}
            >
              {PULPIT_WORKSHOPS_SEE_ALL} →
            </Link>
          </div>
          {data.sidebarWorkshops.length === 0 ? (
            <p className="text-sm text-secondary">{PULPIT_WORKSHOPS_EMPTY}</p>
          ) : (
            <ul className="-mx-2 space-y-1">
              {data.sidebarWorkshops.map((workshop) => (
                <li key={workshop.id}>
                  <SidebarWorkshopRow workshop={workshop} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}