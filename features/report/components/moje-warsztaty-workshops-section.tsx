"use client";

import { MojeWarsztatyCalendarPanel } from "@/features/report/components/moje-warsztaty-calendar-panel";
import { WorkshopListStatusChip } from "@/features/report/components/moje-warsztaty-chips";
import type { WorkshopCalendarSource } from "@/features/report/domain/moje-warsztaty-calendar";
import {
  MOJE_WARSZTATY_EMPTY_YEAR,
  MOJE_WARSZTATY_FACILITY_FILTER_LABEL,
  MOJE_WARSZTATY_LIST_MODEL_HEADER,
  MOJE_WARSZTATY_LIST_STATUS_HEADER,
  MOJE_WARSZTATY_LIST_TERMIN_HEADER,
  MOJE_WARSZTATY_TAB_CALENDAR,
  MOJE_WARSZTATY_TAB_LIST,
} from "@/features/report/domain/report-messages";
import type { TrainerWorkshopListRowView } from "@/features/report/domain/moje-warsztaty-workshop-list";
import { Table, TableCard } from "@/components/application/table/table";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  view: "list" | "calendar";
  listRows: TrainerWorkshopListRowView[];
  calendarMonthYm: string;
  calendarSources: WorkshopCalendarSource[];
  year: number;
  onOpenWorkshop: (workshopId: string) => void;
};

export function MojeWarsztatyWorkshopsSection({
  view,
  listRows,
  calendarMonthYm,
  calendarSources,
  year,
  onOpenWorkshop,
}: Props) {
  const sectionTitle = view === "calendar" ? MOJE_WARSZTATY_TAB_CALENDAR : MOJE_WARSZTATY_TAB_LIST;
  const countBadge = view === "list" ? listRows.length : undefined;

  return (
    <TableCard.Root className="ring-1 ring-secondary">
      <TableCard.Header title={sectionTitle} badge={countBadge} />
      <div className="px-4 py-4 sm:px-6 sm:py-5">
        {view === "list" ? (
          <WorkshopListPanel rows={listRows} onOpenWorkshop={onOpenWorkshop} />
        ) : (
          <MojeWarsztatyCalendarPanel
            year={year}
            calendarMonthYm={calendarMonthYm}
            sources={calendarSources}
            onSelectWorkshop={onOpenWorkshop}
          />
        )}
      </div>
    </TableCard.Root>
  );
}

function WorkshopListPanel({
  rows,
  onOpenWorkshop,
}: {
  rows: TrainerWorkshopListRowView[];
  onOpenWorkshop: (workshopId: string) => void;
}) {
  if (rows.length === 0) {
    return (
      <p className="text-md text-secondary" role="status">
        {MOJE_WARSZTATY_EMPTY_YEAR}
      </p>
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