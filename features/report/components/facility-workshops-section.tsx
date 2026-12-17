"use client";

import { useRouter } from "next/navigation";

import {
  buildTrainerFacilityDetailHref,
  formatFacilityYearWorkshopCount,
} from "@/features/report/domain/facility-workshops-section";
import {
  buildMojeWarsztatyHubHref,
  buildMonthEditorHref,
} from "@/features/report/domain/moje-warsztaty-routing";
import {
  ADD_WORKSHOP_LABEL,
  FACILITY_WORKSHOPS_SECTION_TITLE,
  FACILITY_WORKSHOPS_SEE_ALL_LABEL,
  INCOMPLETE_FACILITY_ADD_WORKSHOP_HELPER,
  MOJE_WARSZTATY_YEAR_LABEL,
} from "@/features/report/domain/report-messages";
import { TrainerHubFilterSelect } from "@/features/report/components/trainer-hub-filter-controls";
import {
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_RADIUS_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import type { FacilityWorkshopsSectionData } from "@/features/report/server/load-facility-workshops-section";
import { Button } from "@/components/base/buttons/button";
import { TableCard } from "@/components/application/table/table";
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
  const addHref = data.openMonthsForPicker[0]
    ? buildMonthEditorHref(data.openMonthsForPicker[0].slice(0, 7), {
        newWorkshop: true,
        facilityId: data.facilityId,
        returnTo: "months",
      })
    : null;

  return (
    <TableCard.Root
      role="region"
      className={cx(TRAINER_HUB_CARD_RADIUS_CLASS, "bg-transparent shadow-none ring-0")}
      aria-labelledby={headingId}
    >
      <TableCard.Header title={FACILITY_WORKSHOPS_SECTION_TITLE} badge={data.workshopCount} />
      <div className={cx(TRAINER_HUB_CARD_PADDING_CLASS, "flex flex-col gap-4")}>
        <p id={headingId} className="sr-only">
          {FACILITY_WORKSHOPS_SECTION_TITLE}
        </p>
        <p className={TRAINER_HUB_MUTED_TEXT_CLASS}>{countLabel}</p>

        <TrainerHubFilterSelect
          label={MOJE_WARSZTATY_YEAR_LABEL}
          value={String(data.year)}
          options={data.yearOptions.map((year) => ({
            value: String(year),
            label: String(year),
          }))}
          onChange={(value) => {
            router.push(
              buildTrainerFacilityDetailHref(data.facilityId, Number.parseInt(value, 10)),
            );
          }}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
          {addHref ? (
            <Button
              href={addHref}
              color="secondary"
              className={cx("w-full sm:w-auto sm:shrink-0", TRAINER_HUB_BUTTON_SECONDARY_CLASS)}
            >
              {`+ ${ADD_WORKSHOP_LABEL}`}
            </Button>
          ) : (
            <Button
              isDisabled
              aria-disabled="true"
              color="secondary"
              className={cx("w-full sm:w-auto sm:shrink-0", TRAINER_HUB_BUTTON_SECONDARY_CLASS)}
              data-testid="add-workshop-disabled-pill"
            >
              {`+ ${ADD_WORKSHOP_LABEL}`}
            </Button>
          )}
          <Button
            href={listHref}
            color="secondary"
            className={cx("w-full sm:w-auto sm:shrink-0", TRAINER_HUB_BUTTON_SECONDARY_CLASS)}
          >
            {FACILITY_WORKSHOPS_SEE_ALL_LABEL}
          </Button>
        </div>

        {data.facilityIncomplete && (
          <p className="text-sm text-secondary">{INCOMPLETE_FACILITY_ADD_WORKSHOP_HELPER}</p>
        )}
      </div>
    </TableCard.Root>
  );
}