export type AdminExportEvent = "admin_export_workshops" | "admin_export_summary";

export type AdminExportResult =
  | "success"
  | "forbidden"
  | "invalid_month"
  | "cap_exceeded"
  | "overlap"
  | "error"
  | "page_mismatch";

export function logAdminExport(payload: {
  event: AdminExportEvent;
  actor: string | null;
  month: string | null;
  result: AdminExportResult;
  rowCount: number;
}): void {
  console.log(
    JSON.stringify({
      event: payload.event,
      actor: payload.actor,
      month: payload.month,
      result: payload.result,
      rowCount: payload.rowCount,
    }),
  );
}