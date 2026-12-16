"use client";

import { useRouter } from "next/navigation";

import { AddWorkshopHeaderButton } from "@/features/report/components/add-workshop-header-button";
import {
  buildTrainerFacilityDetailHref,
  formatFacilityYearWorkshopCount,
} from "@/features/report/domain/facility-workshops-section";
import { buildMojeWarsztatyHubHref } from "@/features/report/domain/moje-warsztaty-routing";
import {
  FACILITY_WORKSHOPS_SECTION_TITLE,
  FACILITY_WORKSHOPS_SEE_ALL_LABEL,
  INCOMPLETE_FACILITY_ADD_WORKSHOP_HELPER,
  MOJE_WARSZTATY_YEAR_LABEL,
} from "@/features/report/domain/report-messages";
import type { FacilityWorkshopsSectionData } from "@/features/report/server/load-facility-workshops-section";
import { Button } from "@/components/base/buttons/button";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  data: FacilityWorkshopsSectionData;
};

export function FacilityWorkshopsSection({ data }: Props) {
  const router = useRouter();
  const headingId = "facility-workshops-heading";
  const countLabel = formatFacilityYearWorkshopCount(data.workshopCount, data.year);

  const listHref = buildMojeWarsztatyHubHref({
    year: data.year,
    facilityId: data.facilityId,
  });

  return (
    <section
      className="mb-5 rounded-lg border border-secondary bg-secondary px-5 py-4"
      aria-labelledby={headingId}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id={headingId} className="text-md font-bold text-primary">
          {FACILITY_WORKSHOPS_SECTION_TITLE}
        </h2>
        <label className="grid gap-1 text-sm font-semibold">
          {MOJE_WARSZTATY_YEAR_LABEL}
          <select
            className={cx(
              focusRingClassName,
              "min-h-11 rounded-lg border border-primary bg-primary px-3 text-md",
            )}
            value={data.year}
            onChange={(event) => {
              router.push(
                buildTrainerFacilityDetailHref(
                  data.facilityId,
                  Number.parseInt(event.target.value, 10),
                ),
              );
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
      <p className="mt-2 text-sm text-secondary">{countLabel}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
        <AddWorkshopHeaderButton
          year={data.year}
          openMonths={data.openMonthsForPicker}
          reportByMonth={data.reportByMonth}
          facilityId={data.facilityId}
          requireMonthPicker
          returnTo="months"
        />
        <Button href={listHref} color="secondary" className="sm:shrink-0">
          {FACILITY_WORKSHOPS_SEE_ALL_LABEL}
        </Button>
      </div>
      {data.facilityIncomplete && (
        <p className="mt-3 text-sm text-secondary">{INCOMPLETE_FACILITY_ADD_WORKSHOP_HELPER}</p>
      )}
    </section>
  );
}