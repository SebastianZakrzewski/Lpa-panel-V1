"use client";

import { useState, type ReactNode } from "react";

import { ListRowDeleteButton } from "@/features/report/components/list-row-delete-button";
import {
  TRAINER_HUB_LIST_HEADER_CELL_CLASS,
  TRAINER_HUB_LIST_HEADER_ROW_CLASS,
  TRAINER_HUB_LIST_ROW_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

export type WorkshopListColumn<TRow> = {
  header: string;
  render: (row: TRow) => ReactNode;
};

export type WorkshopListDeleteResult =
  | { ok: true }
  | { ok: false; formError?: string };

export type WorkshopListProps<TRow extends { id: string }> = {
  rows: TRow[];
  columns: WorkshopListColumn<TRow>[];
  gridColumnsClass: string;
  listAriaLabel: string;
  showDeleteForRow: (row: TRow) => boolean;
  deleteAriaLabel: (row: TRow) => string;
  onOpenRow: (row: TRow) => void;
  onDeleteRow: (row: TRow) => Promise<WorkshopListDeleteResult>;
  onDeleteSuccess?: (row: TRow) => void;
  beforeList?: ReactNode;
  afterList?: ReactNode;
  rowTestId?: (row: TRow) => string | undefined;
  rowButtonClassName?: string;
};

export function WorkshopList<TRow extends { id: string }>({
  rows,
  columns,
  gridColumnsClass,
  listAriaLabel,
  showDeleteForRow,
  deleteAriaLabel,
  onOpenRow,
  onDeleteRow,
  onDeleteSuccess,
  beforeList,
  afterList,
  rowTestId,
  rowButtonClassName,
}: WorkshopListProps<TRow>) {
  const [listFormError, setListFormError] = useState<string | null>(null);

  return (
    <div>
      <div
        className={cx(TRAINER_HUB_LIST_HEADER_ROW_CLASS, gridColumnsClass)}
        aria-hidden
      >
        {columns.map((column) => (
          <span key={column.header} className={TRAINER_HUB_LIST_HEADER_CELL_CLASS}>
            {column.header}
          </span>
        ))}
      </div>
      {beforeList}
      {listFormError ? (
        <p
          role="alert"
          className="border-b border-black/10 px-4 py-3 text-sm text-error-primary sm:px-6"
        >
          {listFormError}
        </p>
      ) : null}
      <ul className="divide-y divide-black/10" aria-label={listAriaLabel}>
        {rows.map((row) => (
          <li
            key={row.id}
            className="relative"
            data-testid={rowTestId?.(row)}
          >
            <button
              type="button"
              className={cx(
                focusRingClassName,
                TRAINER_HUB_LIST_ROW_CLASS,
                gridColumnsClass,
                "w-full pr-12 text-left",
                rowButtonClassName,
              )}
              onClick={() => {
                onOpenRow(row);
              }}
            >
              {columns.map((column) => (
                <span key={column.header}>{column.render(row)}</span>
              ))}
            </button>
            {showDeleteForRow(row) ? (
              <span className="absolute inset-y-0 right-2 flex items-center">
                <ListRowDeleteButton
                  label={deleteAriaLabel(row)}
                  onDelete={async () => {
                    setListFormError(null);
                    const result = await onDeleteRow(row);
                    if (!result.ok) {
                      setListFormError(result.formError ?? NOT_FOUND_MESSAGE);
                      return;
                    }
                    onDeleteSuccess?.(row);
                  }}
                />
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      {afterList}
    </div>
  );
}