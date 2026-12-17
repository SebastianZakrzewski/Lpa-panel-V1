"use client";

import { Calendar } from "@untitledui/icons";

import { deleteWorkshopAction } from "@/features/report/actions/delete-workshop-action";
import {
  TrainerHubEmptyState,
  TrainerHubListFrame,
} from "@/features/report/components/trainer-hub-empty-state";
import { WorkshopList } from "@/features/report/components/workshop-list";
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
  TRAINER_HUB_LIST_PRIMARY_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import type { TrainerWorkshopListRowView } from "@/features/report/domain/moje-warsztaty-workshop-list";
import { Button } from "@/components/base/buttons/button";

const WORKSHOP_LIST_COLUMNS_CLASS =
  "sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.7fr)]";

type Props = {
  listRows: TrainerWorkshopListRowView[];
  addWorkshopHref?: string | null;
  onOpenWorkshop: (workshopId: string) => void;
  onDeleteSuccess?: () => void;
};

export function MojeWarsztatyWorkshopsSection({
  listRows,
  addWorkshopHref = null,
  onOpenWorkshop,
  onDeleteSuccess,
}: Props) {
  return (
    <TrainerHubListFrame>
      {listRows.length === 0 ? (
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
      ) : (
        <WorkshopList
          rows={listRows}
          gridColumnsClass={WORKSHOP_LIST_COLUMNS_CLASS}
          listAriaLabel="Lista warsztatów"
          columns={[
            {
              header: MOJE_WARSZTATY_LIST_TERMIN_HEADER,
              render: (row) => (
                <span className={TRAINER_HUB_LIST_PRIMARY_CLASS}>{row.terminLabel}</span>
              ),
            },
            {
              header: MOJE_WARSZTATY_FACILITY_FILTER_LABEL,
              render: (row) => (
                <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{row.facilityName}</span>
              ),
            },
            {
              header: MOJE_WARSZTATY_LIST_MODEL_HEADER,
              render: (row) => (
                <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{row.modelLabel}</span>
              ),
            },
            {
              header: MOJE_WARSZTATY_LIST_STATUS_HEADER,
              render: (row) => (
                <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{row.statusLabel}</span>
              ),
            },
          ]}
          showDeleteForRow={(row) => row.statusStage !== "submitted"}
          deleteAriaLabel={(row) => `Usuń ${row.terminLabel}`}
          onOpenRow={(row) => {
            onOpenWorkshop(row.id);
          }}
          onDeleteRow={async (row) => deleteWorkshopAction({ workshopId: row.id })}
          onDeleteSuccess={() => {
            onDeleteSuccess?.();
          }}
        />
      )}
    </TrainerHubListFrame>
  );
}