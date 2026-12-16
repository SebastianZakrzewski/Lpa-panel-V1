"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { PULPIT_INCOMPLETE_CHIP_LABEL } from "@/features/report/domain/pulpit";
import {
  MOJE_WARSZTATY_YEAR_LABEL,
  PULPIT_GAPS_EMPTY,
  PULPIT_GAPS_HEADING,
  PULPIT_KPI_CHILDREN,
  PULPIT_KPI_FACILITIES,
  PULPIT_KPI_WORKSHOPS,
  PULPIT_PAGE_TITLE,
} from "@/features/report/domain/report-messages";
import type { PulpitPageData } from "@/features/report/server/load-pulpit";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  data: PulpitPageData;
};

function buildPulpitHref(year: number): string {
  const params = new URLSearchParams({ year: String(year) });
  return `/pulpit?${params.toString()}`;
}

export function PulpitPanel({ data }: Props) {
  const router = useRouter();

  return (
    <div className="space-y-8">
      <h1 className="text-display-xs font-semibold text-primary">{PULPIT_PAGE_TITLE}</h1>

      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm font-semibold">
          {MOJE_WARSZTATY_YEAR_LABEL}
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

      <dl
        className="grid gap-4 sm:grid-cols-3"
        aria-label="Podsumowanie roku"
      >
        <div className="rounded-lg border border-secondary bg-primary p-5 shadow-xs">
          <dt className="text-xs font-semibold text-tertiary">{PULPIT_KPI_WORKSHOPS}</dt>
          <dd className="mt-2 text-display-sm font-semibold text-primary">
            {data.counts.workshops}
          </dd>
        </div>
        <div className="rounded-lg border border-secondary bg-primary p-5 shadow-xs">
          <dt className="text-xs font-semibold text-tertiary">{PULPIT_KPI_CHILDREN}</dt>
          <dd className="mt-2 text-display-sm font-semibold text-primary">
            {data.counts.children}
          </dd>
        </div>
        <div className="rounded-lg border border-secondary bg-primary p-5 shadow-xs">
          <dt className="text-xs font-semibold text-tertiary">{PULPIT_KPI_FACILITIES}</dt>
          <dd className="mt-2 text-display-sm font-semibold text-primary">
            {data.counts.facilities}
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
            {data.gapRows.map((row) => (
              <li key={row.id}>
                <Link
                  href={row.href}
                  className={cx(
                    focusRingClassName,
                    "block px-4 py-4 font-medium text-primary no-underline hover:bg-secondary",
                  )}
                >
                  {row.kind === "facility" ? (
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
                  ) : (
                    <>
                      {row.primaryText}{" "}
                      <span className="font-semibold text-utility-blue-600 underline">
                        {row.actionLabel}
                      </span>
                    </>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}