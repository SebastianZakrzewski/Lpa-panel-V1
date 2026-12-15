import {
  canSubmitReport,
  type WorkshopGap,
} from "@/features/report/domain/workshop-report";

export function isMonthReportSubmitEnabled(
  status: "missing" | "open" | "submitted",
  gaps: WorkshopGap[],
): boolean {
  return status === "open" && canSubmitReport(gaps);
}