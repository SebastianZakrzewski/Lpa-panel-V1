"use client";

import type { ComponentType } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  AlertCircle,
  Building07,
  Calendar,
  ChevronRight,
  File05,
  MarkerPin01,
  Users01,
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
  PULPIT_OPEN_REPORT_ARROW_LABEL,
  PULPIT_PAGE_TITLE,
  TRAINER_HUB_PROMO_TAGLINE,
  PULPIT_WORKSHOPS_EMPTY,
  PULPIT_WORKSHOPS_SEE_ALL,
  PULPIT_WORKSHOPS_SIDEBAR_TITLE,
  PULPIT_WORKSHOPS_TODAY,
  PULPIT_YEAR_SUMMARY_HEADING,
  STAGE_OPEN_CHIP,
} from "@/features/report/domain/report-messages";
import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import {
  TRAINER_HUB_BODY_TEXT_CLASS,
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_RADIUS_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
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

const pulpitCardClassName = cx(
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_RADIUS_CLASS,
  "border border-secondary bg-primary shadow-xs",
);

/** Fades month illustration into the white report card — narrow band so more art stays visible. */
const pulpitMonthHeroArtFadeClassName =
  "bg-linear-to-r from-primary from-[2%] via-primary/45 via-[18%] to-transparent to-[42%]";
const pulpitMonthHeroArtFadeMobileClassName =
  "bg-linear-to-t from-primary from-[8%] via-primary/35 via-[28%] to-transparent";
const pulpitMonthHeroArtObjectClassName = "object-cover object-[58%_50%]";

function MiniBarSparkline({ accentClass, seed }: { accentClass: string; seed: number }) {
  const heights = [35, 58, 42, 72, 48, 65, 40].map(
    (base, index) => base + ((seed + index * 7) % 18),
  );
  return (
    <div className="mt-4 flex h-10 items-end gap-1.5" aria-hidden>
      {heights.map((height, index) => (
        <div
          key={index}
          className={cx("flex-1 rounded-sm opacity-85", accentClass)}
          style={{ height: `${Math.min(height, 100)}%` }}
        />
      ))}
    </div>
  );
}

function PulpitKpiCard({
  value,
  label,
  unit,
  icon: Icon,
  sparkSeed,
  sparkClass,
}: {
  value: number;
  label: string;
  unit: string;
  icon: ComponentType<{ className?: string }>;
  sparkSeed: number;
  sparkClass: string;
}) {
  return (
    <div className={pulpitCardClassName}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-secondary">
          <Icon className="size-5 text-fg-brand-secondary" aria-hidden />
        </div>
      </div>
      <dt className="mt-4 text-sm font-medium text-tertiary">{label}</dt>
      <dd className="mt-1 text-display-xs font-semibold text-primary tabular-nums">
        {value}{" "}
        <span className="text-md font-medium text-tertiary">{unit}</span>
      </dd>
      <MiniBarSparkline accentClass={sparkClass} seed={sparkSeed} />
    </div>
  );
}

function gapRowIcon(row: PulpitGapRow) {
  if (row.kind === "facility") {
    return MarkerPin01;
  }
  if (row.kind === "month-missing") {
    return AlertCircle;
  }
  return File05;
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

function GapRowLink({ row }: { row: PulpitGapRow }) {
  const Icon = gapRowIcon(row);
  const monthIso = gapRowMonthIso(row);

  return (
    <Link
      href={row.href}
      className={cx(
        focusRingClassName,
        "flex items-center gap-3 px-4 py-3.5 font-medium text-primary no-underline hover:bg-secondary",
      )}
    >
      <span
        className={cx(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          gapRowIconClass(row),
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        {monthIso && row.kind === "draft-fields" ? (
          <>
            <span className="block font-semibold text-primary">
              {formatPolishMonthTitle(monthIso)} · {STAGE_OPEN_CHIP}
            </span>
            <span className="mt-0.5 block text-sm font-normal text-secondary">
              {formatPulpitFieldGapLead(row.fieldLabels)}
              <span className="sr-only"> {row.primaryText}</span>
            </span>
          </>
        ) : monthIso && (row.kind === "month-missing" || row.kind === "month-draft") ? (
          <span className="block text-sm font-semibold text-primary">{row.primaryText}</span>
        ) : row.kind === "facility" ? (
          <>
            <span className="block font-semibold text-primary">{row.primaryText}</span>
            <span className="mt-0.5 block text-sm font-normal text-secondary">
              {PULPIT_FACILITY_GAP_HINT}
            </span>
          </>
        ) : (
          <span className="block text-sm text-primary">{row.primaryText}</span>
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
      <div>
        <Button
          href={featured.actionHref}
          color="secondary"
          size="lg"
          className="min-h-11 rounded-full! border-0 bg-[#1B2D4A] px-5 text-white hover:bg-[#152438] hover:text-white"
          iconTrailing={ChevronRight}
        >
          {PULPIT_OPEN_REPORT_ARROW_LABEL}
        </Button>
      </div>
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
        tagline={TRAINER_HUB_PROMO_TAGLINE}
        desktopArtSrc="/images/pulpit/pulpit.png"
        desktopArtObjectClassName="object-cover object-center -scale-x-100"
        mobileArtSrc="/images/pulpit/pulpit-mobile.png"
        mobileArtObjectClassName="object-cover object-center -scale-x-100"
      />

      <header className="space-y-1">
        <p className="text-display-sm font-semibold text-primary">{data.greeting}</p>
        <p className={cx("text-secondary", TRAINER_HUB_BODY_TEXT_CLASS)}>{data.todayLine}</p>
      </header>

      {featured ? (
        <div
          className={cx(
            "relative overflow-hidden border border-secondary shadow-xs",
            TRAINER_HUB_CARD_RADIUS_CLASS,
            featuredHeroArt ? "bg-primary" : "bg-linear-to-br from-[#FFD803]/35 via-[#FFF8D6] to-primary",
          )}
        >
          {featuredHeroArt ? (
            <div className="relative flex min-h-[260px] flex-col md:grid md:min-h-[300px] md:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)]">
              <div
                className="relative aspect-[4/3] w-full shrink-0 overflow-hidden sm:aspect-[5/3] md:hidden"
                aria-hidden
              >
                <Image
                  src={featuredHeroArt.src}
                  alt=""
                  fill
                  priority
                  sizes="100vw"
                  className={pulpitMonthHeroArtObjectClassName}
                />
                <div className={cx("absolute inset-0", pulpitMonthHeroArtFadeMobileClassName)} />
              </div>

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

              <div className="relative hidden min-h-[300px] md:block" aria-hidden>
                <Image
                  src={featuredHeroArt.src}
                  alt={featuredHeroArt.alt}
                  fill
                  priority
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className={pulpitMonthHeroArtObjectClassName}
                />
                <div className={cx("absolute inset-0", pulpitMonthHeroArtFadeClassName)} />
              </div>
            </div>
          ) : (
            <>
              <div className="absolute inset-0 min-h-[260px]" aria-hidden>
                <RibbonFieldGradient />
              </div>
              <div
                className={cx(
                  "relative z-10 flex min-h-[260px] flex-col justify-center gap-4",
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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="pulpit-year-heading" className="text-lg font-semibold text-primary">
            {PULPIT_YEAR_SUMMARY_HEADING}
          </h2>
          <label className="grid gap-1 text-sm font-semibold text-primary">
            <span className="sr-only">{MOJE_WARSZTATY_YEAR_LABEL}</span>
            <select
              className={cx(
                focusRingClassName,
                "min-h-11 min-w-[7.5rem] rounded-lg border border-primary bg-primary px-3 text-md",
              )}
              aria-label={MOJE_WARSZTATY_YEAR_LABEL}
              value={data.year}
              onChange={(event) => {
                router.push(buildPulpitHref(Number.parseInt(event.target.value, 10)));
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
        <dl className="grid gap-4 sm:grid-cols-3">
          <PulpitKpiCard
            label={PULPIT_KPI_WORKSHOPS}
            value={data.counts.workshops}
            unit={pulpitCountUnit(
              data.counts.workshops,
              "warsztat",
              "warsztaty",
              PULPIT_KPI_WORKSHOPS_UNIT,
            )}
            icon={Calendar}
            sparkSeed={data.counts.workshops}
            sparkClass="bg-[#F8B322]/70"
          />
          <PulpitKpiCard
            label={PULPIT_KPI_CHILDREN}
            value={data.counts.children}
            unit={pulpitCountUnit(
              data.counts.children,
              "dziecko",
              "dzieci",
              PULPIT_KPI_CHILDREN_UNIT,
            )}
            icon={Users01}
            sparkSeed={data.counts.children}
            sparkClass="bg-[#54C0DA]/70"
          />
          <PulpitKpiCard
            label={PULPIT_KPI_FACILITIES}
            value={data.counts.facilities}
            unit={pulpitCountUnit(
              data.counts.facilities,
              "placówka",
              "placówki",
              PULPIT_KPI_FACILITIES_UNIT,
            )}
            icon={Building07}
            sparkSeed={data.counts.facilities}
            sparkClass="bg-[#A78BFA]/70"
          />
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <section aria-labelledby="pulpit-gaps-heading" className={pulpitCardClassName}>
          <div className="mb-3 flex items-center gap-2">
            <h2 id="pulpit-gaps-heading" className="text-lg font-semibold text-primary">
              {PULPIT_GAPS_HEADING}
            </h2>
            {gapBadgeCount > 0 ? (
              <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-[#F8B322] px-2 py-0.5 text-xs font-bold text-primary">
                {gapBadgeCount}
              </span>
            ) : null}
          </div>
          {gapRows.length === 0 ? (
            <p className="text-secondary" role="status">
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
                      "cursor-pointer px-2 py-2 text-sm font-semibold text-secondary",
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
              className={cx(focusRingClassName, "text-sm font-semibold text-utility-blue-600")}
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