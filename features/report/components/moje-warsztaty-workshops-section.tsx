"use client";

import { useRouter } from "next/navigation";
import { Calendar } from "@untitledui/icons";

import { deleteWorkshopAction } from "@/features/report/actions/delete-workshop-action";
import { ListRowDeleteButton } from "@/features/report/components/list-row-delete-button";

import {
  TrainerHubEmptyState,
  TrainerHubListFrame,
} from "@/features/report/components/trainer-hub-empty-state";
import {
  ADD_WORKSHOP_LABEL,
  MOJE_WARSZTATY_EMPTY_YEAR,
  MOJE_WARSZTATY_EMPTY_YEAR_HINT,
  MOJE_WARSZTATY_FACILITY_FILTER_LABEL,
  MOJE_WARSZTATY_LIST_MODEL_HEADER,
  MOJE_WARSZTATY_LIST_STATUS_HEADER,
  MOJE_WARSZTATY_LIST_TERMIN_HEADER,
} from "@/features/report/domain/report-messages";
import {
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_LIST_HEADER_CELL_CLASS,
  TRAINER_HUB_LIST_HEADER_ROW_CLASS,
  TRAINER_HUB_LIST_PRIMARY_CLASS,
  TRAINER_HUB_LIST_ROW_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import type { TrainerWorkshopListRowView } from "@/features/report/domain/moje-warsztaty-workshop-list";
import { Button } from "@/components/base/buttons/button";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

const WORKSHOP_LIST_COLUMNS_CLASS =
  "sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.7fr)]";

type Props = {
  listRows: TrainerWorkshopListRowView[];
  addWorkshopHref?: string | null;
  onOpenWorkshop: (workshopId: string) => void;
};

export function MojeWarsztatyWorkshopsSection({
  listRows,
  addWorkshopHref = null,
  onOpenWorkshop,
}: Props) {
  return (
    <TrainerHubListFrame>
      <WorkshopListPanel
        rows={listRows}
        addWorkshopHref={addWorkshopHref}
        onOpenWorkshop={onOpenWorkshop}
      />
    </TrainerHubListFrame>
  );
}

function WorkshopListPanel({
  rows,
  addWorkshopHref,
  onOpenWorkshop,
}: {
  rows: TrainerWorkshopListRowView[];
  addWorkshopHref: string | null;
  onOpenWorkshop: (workshopId: string) => void;
}) {
  const router = useRouter();
  if (rows.length === 0) {
    return (
      <TrainerHubEmptyState
        icon={Calendar}
        title={MOJE_WARSZTATY_EMPTY_YEAR}
        description={MOJE_WARSZTATY_EMPTY_YEAR_HINT}
        action={
          addWorkshopHref ? (
            <Button
              href={addWorkshopHref}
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
        }
      />
    );
  }

  return (
    <div>
      <div
        className={cx(TRAINER_HUB_LIST_HEADER_ROW_CLASS, WORKSHOP_LIST_COLUMNS_CLASS)}
        aria-hidden
      >
        <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>{MOJE_WARSZTATY_LIST_TERMIN_HEADER}</span>
        <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>{MOJE_WARSZTATY_FACILITY_FILTER_LABEL}</span>
        <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>{MOJE_WARSZTATY_LIST_MODEL_HEADER}</span>
        <span className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>{MOJE_WARSZTATY_LIST_STATUS_HEADER}</span>
      </div>
      <ul className="divide-y divide-black/10" aria-label="Lista warsztatów">
        {rows.map((row) => (
          <li key={row.id} className="relative">
            <button
              type="button"
              className={cx(
                focusRingClassName,
                TRAINER_HUB_LIST_ROW_CLASS,
                WORKSHOP_LIST_COLUMNS_CLASS,
                "w-full pr-12 text-left",
              )}
              onClick={() => {
                onOpenWorkshop(row.id);
              }}
            >
              <span className={TRAINER_HUB_LIST_PRIMARY_CLASS}>{row.terminLabel}</span>
              <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{row.facilityName}</span>
              <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{row.modelLabel}</span>
              <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{row.statusLabel}</span>
            </button>
            {row.statusStage !== "submitted" ? (
              <span className="absolute inset-y-0 right-2 flex items-center">
                <ListRowDeleteButton
                  label={`Usuń ${row.terminLabel}`}
                  onDelete={async () => {
                    const result = await deleteWorkshopAction({ workshopId: row.id });
                    if (result.ok) {
                      router.refresh();
                    }
                  }}
                />
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}