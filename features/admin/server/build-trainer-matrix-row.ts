import { classifyMonths, type MonthTiming } from "@/features/report/domain/classify-months";
import {
  kindFromReport,
  type MonthlyReportSnapshot,
  stageFromReport,
  type MatrixReportStage,
} from "@/features/admin/domain/matrix-month-cell";
import type { AdminTrainerListRow } from "@/features/admin/repositories/admin-matrix-repository";

export type MatrixMonthCellView = {
  month: string;
  stage: MatrixReportStage;
  kind: "workshops" | "zero" | null;
  timing: MonthTiming | null;
  reportId: string | null;
};

export type MatrixTrainerRowView = {
  trainerId: string;
  companyName: string | null;
  createdAt: string;
  monthCells: MatrixMonthCellView[] | null;
};

export function classifyTrainerMonthsForMatrix(input: {
  trainer: AdminTrainerListRow;
  reportingStartMonth: string;
  deadlineDay: number;
  now: Date;
  reports: Array<{ month: string; submittedAt: Date | null }>;
}): Map<string, MonthTiming> {
  const classified = classifyMonths({
    firstReportingMonth: input.trainer.first_reporting_month,
    finalReportingMonth: input.trainer.final_reporting_month,
    reportingStartMonth: input.reportingStartMonth,
    deadlineDay: input.deadlineDay,
    now: input.now,
    reports: input.reports,
  });
  return new Map(classified.map((row) => [row.month, row.timing]));
}

export function buildMatrixTrainerRow(input: {
  trainer: AdminTrainerListRow;
  columnMonths: string[];
  timingByMonth: Map<string, MonthTiming>;
  reportsByMonth: Map<string, MonthlyReportSnapshot>;
}): MatrixTrainerRowView {
  if (!input.trainer.first_reporting_month) {
    return {
      trainerId: input.trainer.id,
      companyName: input.trainer.company_name,
      createdAt: input.trainer.created_at,
      monthCells: null,
    };
  }

  const monthCells = input.columnMonths.map((month) => {
    const report = input.reportsByMonth.get(month);
    const stage = stageFromReport(report);
    const kind = kindFromReport(stage, report);
    return {
      month,
      stage,
      kind,
      timing: input.timingByMonth.get(month) ?? null,
      reportId: report?.id ?? null,
    };
  });

  return {
    trainerId: input.trainer.id,
    companyName: input.trainer.company_name,
    createdAt: input.trainer.created_at,
    monthCells,
  };
}