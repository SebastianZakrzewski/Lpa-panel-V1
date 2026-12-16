"use client";

import { WorkshopListStatusChip } from "@/features/report/components/moje-warsztaty-chips";
import {
  MOJE_WARSZTATY_EMPTY_YEAR,
  MOJE_WARSZTATY_FACILITY_FILTER_LABEL,
  MOJE_WARSZTATY_LIST_MODEL_HEADER,
  MOJE_WARSZTATY_LIST_STATUS_HEADER,
  MOJE_WARSZTATY_LIST_TERMIN_HEADER,
  MOJE_WARSZTATY_TAB_LIST,
} from "@/features/report/domain/report-messages";
import {
  MOJE_WARSZTATY_BODY_TEXT_CLASS,
  MOJE_WARSZTATY_CARD_PADDING_CLASS,
  MOJE_WARSZTATY_CARD_RADIUS_CLASS,
} from "@/features/report/components/moje-warsztaty-page-layout";
import { TRAINER_HUB_BUTTON_PRIMARY_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import type { TrainerWorkshopListRowView } from "@/features/report/domain/moje-warsztaty-workshop-list";
import { Button } from "@/components/base/buttons/button";
import { Table, TableCard } from "@/components/application/table/table";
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
    <TableCard.Root className={cx(MOJE_WARSZTATY_CARD_RADIUS_CLASS, "bg-transparent shadow-none ring-0")}>
      <TableCard.Header title={MOJE_WARSZTATY_TAB_LIST} badge={listRows.length} />
      <div className={MOJE_WARSZTATY_CARD_PADDING_CLASS}>
        <WorkshopListPanel
          rows={listRows}
          addWorkshopHref={addWorkshopHref}
          onOpenWorkshop={onOpenWorkshop}
        />
      </div>
    </TableCard.Root>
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
      <div className="flex flex-col items-start gap-3" role="status">
        <p className={cx("text-secondary", MOJE_WARSZTATY_BODY_TEXT_CLASS)}>
          {MOJE_WARSZTATY_EMPTY_YEAR}
        </p>
        {addWorkshopHref ? (
          <Button href={addWorkshopHref} className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}>
            Dodaj warsztat
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <Table aria-label="Lista warsztatów" className="-mx-4 sm:-mx-6">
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
      <ul className="space-y-3 md:hidden" aria-label="Lista warsztatów">
        {rows.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              className={cx(
                focusRingClassName,
                "flex w-full flex-col gap-2 rounded-lg border border-secondary bg-primary p-4 text-left",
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