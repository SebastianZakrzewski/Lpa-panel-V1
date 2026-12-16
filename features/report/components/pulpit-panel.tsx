"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { User01 } from "@untitledui/icons";

import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { RibbonFieldGradient } from "@/components/ui/ribbon-field-gradient";
import type { PulpitGapRow } from "@/features/report/domain/pulpit";
import { PULPIT_INCOMPLETE_CHIP_LABEL } from "@/features/report/domain/pulpit";
import {
  MOJE_WARSZTATY_YEAR_LABEL,
  PULPIT_GAPS_EMPTY,
  PULPIT_GAPS_HEADING,
  PULPIT_KPI_CHILDREN_UNIT,
  PULPIT_KPI_FACILITIES_UNIT,
  PULPIT_KPI_WORKSHOPS_UNIT,
  PULPIT_PAGE_TITLE,
  PULPIT_REPORT_HEADING_PREFIX,
  PULPIT_STATUS_MISSING,
  STAGE_OPEN_CHIP,
} from "@/features/report/domain/report-messages";
import type { PulpitPageData } from "@/features/report/server/load-pulpit";
import { focusRingClassName, primaryActionPillClassName } from "@/lib/ui/focus-ring";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { cx } from "@/utils/cx";

type Props = {
  data: PulpitPageData;
  /** Reserved for trainer photo; pass `src` or `initials` when profile avatars ship. */
  avatar?: {
    src?: string | null;
    initials?: string;
  };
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

function PulpitMonthTitle({ monthIso, className }: { monthIso: string; className?: string }) {
  return (
    <span className={cx("font-semibold text-[#54C0DA]", className)}>
      {formatPolishMonthTitle(monthIso)}
    </span>
  );
}

export function PulpitPanel({ data, avatar }: Props) {
  const router = useRouter();
  const featured = data.featuredReport;

  return (
    <section className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href="/company"
            className={cx(focusRingClassName, "shrink-0 rounded-full")}
            aria-label="Profil trenera — zdjęcie"
          >
            <Avatar
              size="xl"
              border
              contrastBorder
              src={avatar?.src}
              initials={avatar?.initials}
              placeholderIcon={User01}
              alt=""
              className="bg-secondary"
            />
          </Link>
          <h1 className="text-display-xs font-semibold text-primary">{PULPIT_PAGE_TITLE}</h1>
        </div>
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
      </header>

      {featured ? (
        <div className="overflow-hidden rounded-3xl border border-secondary bg-primary shadow-xs">
          <div className="flex flex-col md:flex-row md:min-h-[280px]">
            <div className="flex flex-1 flex-col justify-center gap-4 p-8 md:p-10">
              <p className="text-lg font-semibold text-primary">
                {PULPIT_REPORT_HEADING_PREFIX}{" "}
                <PulpitMonthTitle monthIso={featured.monthIso} />
                <span className="font-normal text-secondary"> · {featured.statusLabel}</span>
              </p>
              <div>
                <Button
                  href={featured.actionHref}
                  color="primary"
                  size="lg"
                  className={primaryActionPillClassName}
                >
                  {featured.actionLabel}
                </Button>
              </div>
            </div>
            <div className="relative min-h-[200px] flex-1 overflow-hidden md:min-h-0">
              <RibbonFieldGradient />
            </div>
          </div>
        </div>
      ) : null}

      <dl className="grid gap-4 sm:grid-cols-3" aria-label="Podsumowanie roku">
        <div className="rounded-2xl border border-secondary bg-primary p-6 shadow-xs">
          <dd className="text-display-sm font-semibold text-primary tabular-nums">
            {data.counts.workshops}{" "}
            <span className="text-lg font-medium text-tertiary">{PULPIT_KPI_WORKSHOPS_UNIT}</span>
          </dd>
        </div>
        <div className="rounded-2xl border border-secondary bg-primary p-6 shadow-xs">
          <dd className="text-display-sm font-semibold text-primary tabular-nums">
            {data.counts.children}{" "}
            <span className="text-lg font-medium text-tertiary">{PULPIT_KPI_CHILDREN_UNIT}</span>
          </dd>
        </div>
        <div className="rounded-2xl border border-secondary bg-primary p-6 shadow-xs">
          <dd className="text-display-sm font-semibold text-primary tabular-nums">
            {data.counts.facilities}{" "}
            <span className="text-lg font-medium text-tertiary">{PULPIT_KPI_FACILITIES_UNIT}</span>
          </dd>
        </div>
      </dl>

      <section aria-labelledby="pulpit-gaps-heading">
        <h2 id="pulpit-gaps-heading" className="text-lg font-semibold text-primary">
          {PULPIT_GAPS_HEADING}
        </h2>
        {data.gapRows.length === 0 ? (
          <p className="mt-3 text-secondary" role="status">
            {PULPIT_GAPS_EMPTY}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-secondary overflow-hidden rounded-lg border border-secondary bg-primary">
            {data.gapRows.map((row) => {
              const monthIso = gapRowMonthIso(row);
              return (
                <li key={row.id}>
                  <Link
                    href={row.href}
                    className={cx(
                      focusRingClassName,
                      "block px-4 py-4 font-medium text-primary no-underline hover:bg-secondary",
                    )}
                  >
                    {monthIso ? (
                      <>
                        <PulpitMonthTitle monthIso={monthIso} />
                        {row.kind === "month-missing" ? (
                          <span className="text-secondary"> · {PULPIT_STATUS_MISSING}</span>
                        ) : null}
                        {row.kind === "month-draft" ? (
                          <span className="text-secondary"> · {STAGE_OPEN_CHIP}</span>
                        ) : null}
                        {row.kind === "draft-fields" ? (
                          <span className="text-secondary"> · {row.primaryText}</span>
                        ) : null}
                      </>
                    ) : (
                      <>
                        {row.primaryText}{" "}
                        <span className="inline-flex rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-700">
                          {PULPIT_INCOMPLETE_CHIP_LABEL}
                        </span>
                        .{" "}
                        <span className="font-semibold text-utility-blue-600 underline">
                          {row.actionLabel}
                        </span>
                      </>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </section>
  );
}