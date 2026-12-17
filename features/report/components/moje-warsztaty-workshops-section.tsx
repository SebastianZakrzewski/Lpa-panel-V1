"use client";

import { Calendar } from "@untitledui/icons";

import { WorkshopListStatusChip } from "@/features/report/components/moje-warsztaty-chips";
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
import { TRAINER_HUB_BUTTON_SECONDARY_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import type { TrainerWorkshopListRowView } from "@/features/report/domain/moje-warsztaty-workshop-list";
import { Button } from "@/components/base/buttons/button";
import { Table } from "@/components/application/table/table";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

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
          ) : null
        }
      />
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <Table aria-label="Lista warsztatów">
          <Table.Header>
            <Table.Head id="termin" label={MOJE_WARSZTATY_LIST_TERMIN_HEADER} isRowHeader />
            <Table.Head id="facility" label={MOJE_WARSZTATY_FACILITY_FILTER_LABEL} />
            <Table.Head id="model" label={MOJE_WARSZTATY_LIST_MODEL_HEADER} />
            <Table.Head id="status" label={MOJE_WARSZTATY_LIST_STATUS_HEADER} className="w-[9.5rem]" />
          </Table.Header>
          <Table.Body>
            {rows.map((row) => (
              <Table.Row
                key={row.id}
                className="cursor-pointer"
                onAction={() => {
                  onOpenWorkshop(row.id);
                }}
              >
                <Table.Cell className="font-semibold text-primary">{row.terminLabel}</Table.Cell>
                <Table.Cell>{row.facilityName}</Table.Cell>
                <Table.Cell className="max-w-xs">{row.modelLabel}</Table.Cell>
                <Table.Cell>
                  <WorkshopListStatusChip
                    label={row.statusLabel}
                    submitted={row.statusStage === "submitted"}
                  />
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </div>
      <ul className="divide-y divide-black/10 md:hidden" aria-label="Lista warsztatów">
        {rows.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              className={cx(
                focusRingClassName,
                "flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-[#f7f7f7]",
              )}
              onClick={() => {
                onOpenWorkshop(row.id);
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-semibold text-primary">{row.terminLabel}</span>
                <WorkshopListStatusChip
                  label={row.statusLabel}
                  submitted={row.statusStage === "submitted"}
                />
              </div>
              <p className="text-sm text-secondary">{row.facilityName}</p>
              <p className="text-sm text-secondary">{row.modelLabel}</p>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}