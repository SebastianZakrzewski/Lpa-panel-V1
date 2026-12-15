"use client";

import { useCallback, useState } from "react";

import {
  ADMIN_EXPORT_FAILED,
  ADMIN_EXPORT_SUMMARY,
  ADMIN_EXPORT_WORKSHOPS,
} from "@/features/admin/domain/admin-messages";
import { formatAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";

type Props = {
  selectedMonth: string | null;
  layout?: "toolbar" | "overview";
};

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

  const buttonClass =
    layout === "overview"
      ? "rounded-lg border border-secondary px-3 py-2 text-sm"
      : "rounded-lg border border-secondary px-3 py-1.5 text-sm";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={buttonClass}
          disabled={disabled}
          onClick={() => download("workshops")}
        >
          {ADMIN_EXPORT_WORKSHOPS}
        </button>
        <button
          type="button"
          className={buttonClass}
          disabled={disabled}
          onClick={() => download("summary")}
        >
          {ADMIN_EXPORT_SUMMARY}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-error-primary">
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