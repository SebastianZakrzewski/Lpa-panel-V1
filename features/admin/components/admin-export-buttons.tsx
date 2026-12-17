"use client";

import { useCallback, useState } from "react";

import { Table, TableCard } from "@/components/application/table/table";
import { Button } from "@/components/base/buttons/button";
import { TRAINER_HUB_BUTTON_SECONDARY_CLASS } from "@/features/report/components/trainer-hub-page-layout";

import {
  ADMIN_EXPORT_DOWNLOAD_LABEL,
  ADMIN_EXPORT_FAILED,
  ADMIN_EXPORT_NEEDS_MONTH,
  ADMIN_EXPORT_ROW_SUMMARY,
  ADMIN_EXPORT_ROW_WORKSHOPS,
  ADMIN_EXPORT_SUMMARY,
  ADMIN_EXPORT_WORKSHOPS,
} from "@/features/admin/domain/admin-messages";
import { formatAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";

type Props = {
  selectedMonth: string | null;
  layout?: "toolbar" | "list";
};

const EXPORT_ROWS = [
  { kind: "workshops" as const, label: ADMIN_EXPORT_ROW_WORKSHOPS, toolbarLabel: ADMIN_EXPORT_WORKSHOPS },
  { kind: "summary" as const, label: ADMIN_EXPORT_ROW_SUMMARY, toolbarLabel: ADMIN_EXPORT_SUMMARY },
];

export function AdminExportButtons({ selectedMonth, layout = "toolbar" }: Props) {
  const [error, setError] = useState<string | null>(null);
  const disabled = !selectedMonth;

  const download = useCallback(
    async (kind: "workshops" | "summary") => {
      if (!selectedMonth) {
        return;
      }
      setError(null);
      const month = formatAdminMonthSearchParam(selectedMonth);
      const path =
        kind === "workshops"
          ? `/api/exports/workshops?month=${encodeURIComponent(`${month}-01`)}`
          : `/api/exports/summary?month=${encodeURIComponent(`${month}-01`)}`;
      const response = await fetch(path);
      const buffer = await response.arrayBuffer();
      if (!response.ok || buffer.byteLength === 0) {
        setError(ADMIN_EXPORT_FAILED);
        return;
      }
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download =
        kind === "workshops" ? `warsztaty-${month}.xlsx` : `zestawienie-${month}.xlsx`;
      anchor.click();
      URL.revokeObjectURL(url);
    },
    [selectedMonth],
  );

  if (layout === "list") {
    return (
      <div className="flex flex-col gap-2">
        <TableCard.Root className="ring-1 ring-secondary">
          <Table aria-label="Eksport raportów" size="sm" className="text-sm">
            <Table.Header>
              <Table.Head id="file" label="Plik" isRowHeader />
              <Table.Head id="action" label="Akcja" />
            </Table.Header>
            <Table.Body>
              {EXPORT_ROWS.map((row) => (
                <Table.Row key={row.kind}>
                  <Table.Cell className="font-medium text-primary">{row.label}</Table.Cell>
                  <Table.Cell>
                    <Button
                      type="button"
                      color="link-color"
                      size="sm"
                      isDisabled={disabled}
                      onClick={() => download(row.kind)}
                    >
                      {ADMIN_EXPORT_DOWNLOAD_LABEL}
                    </Button>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </TableCard.Root>
        {disabled && (
          <p className="text-[13px] leading-5 text-tertiary">{ADMIN_EXPORT_NEEDS_MONTH}</p>
        )}
        {error && (
          <p role="alert" className="text-[13px] leading-5 text-error-primary">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {EXPORT_ROWS.map((row) => (
          <Button
            key={row.kind}
            type="button"
            color="secondary"
            size="sm"
            className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
            isDisabled={disabled}
            onClick={() => download(row.kind)}
          >
            {row.toolbarLabel}
          </Button>
        ))}
      </div>
      {disabled && (
        <p className="text-[13px] leading-5 text-tertiary">{ADMIN_EXPORT_NEEDS_MONTH}</p>
      )}
      {error && (
        <p role="alert" className="text-[13px] leading-5 text-error-primary">
          {error}
        </p>
      )}
    </div>
  );
}

export async function downloadAdminExport(kind: "workshops" | "summary", monthIso: string) {
  const month = formatAdminMonthSearchParam(monthIso);
  const path =
    kind === "workshops"
      ? `/api/exports/workshops?month=${encodeURIComponent(`${month}-01`)}`
      : `/api/exports/summary?month=${encodeURIComponent(`${month}-01`)}`;
  const response = await fetch(path);
  const buffer = await response.arrayBuffer();
  if (!response.ok || buffer.byteLength === 0) {
    throw new Error(ADMIN_EXPORT_FAILED);
  }
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download =
    kind === "workshops" ? `warsztaty-${month}.xlsx` : `zestawienie-${month}.xlsx`;
  anchor.click();
  URL.revokeObjectURL(url);
}