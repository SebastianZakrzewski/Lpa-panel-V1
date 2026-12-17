import type { MonthTiming } from "@/features/report/domain/classify-months";

export type MatrixReportStage = "missing" | "open" | "submitted";

export type MonthlyReportSnapshot = {
  id: string;
  kind: "workshops" | "zero";
  status: "open" | "submitted";
};

export function stageFromReport(report: MonthlyReportSnapshot | undefined): MatrixReportStage {
  if (!report) {
    return "missing";
  }
  return report.status === "submitted" ? "submitted" : "open";
}

export function kindFromReport(
  stage: MatrixReportStage,
  report: MonthlyReportSnapshot | undefined,
): "workshops" | "zero" | null {
  if (stage === "missing" || !report) {
    return null;
  }
  return report.kind;
}

export function timingLabelForCell(
  timingByMonth: Map<string, MonthTiming>,
  month: string,
): MonthTiming | null {
  return timingByMonth.get(month) ?? null;
}

export function buildCellAccessibleName(parts: {
  companyLabel: string;
  monthLabel: string;
  stageLabel: string;
  kindLabel?: string | null;
  timingLabel?: string | null;
}): string {
  const chips = [parts.stageLabel, parts.kindLabel, parts.timingLabel].filter(Boolean);
  return `${parts.companyLabel}, ${parts.monthLabel}, ${chips.join(", ")}`;
}