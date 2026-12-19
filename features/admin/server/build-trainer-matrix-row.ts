import { classifyMonths, type MonthTiming } from "@/features/report/domain/classify-months";
import {
  kindFromReport,
  type MonthlyReportSnapshot,
  stageFromReport,
  type MatrixReportStage,
} from "@/features/admin/domain/matrix-month-cell";
import { trainerAdminDisplayName } from "@/features/admin/domain/trainer-admin-display-name";
import type { AdminTrainerListRow } from "@/features/admin/repositories/admin-matrix-repository";

export type MatrixMonthCellView = {
  month: string;
  stage: MatrixReportStage;
  kind: "workshops" | "zero" | null;
  timing: MonthTiming | null;
  reportId: string | null;
  licenceLabel: string;
};

export type MatrixTrainerRowView = {
  trainerId: string;
  /** Resolved for admin UI (AD-108). */
  displayName: string;
  firstName: string;
  lastName: string;
  companyName: string | null;
  email: string | null;
  createdAt: string;
  monthCells: MatrixMonthCellView[] | null;
};

function displayNameForTrainer(trainer: AdminTrainerListRow): string {
  return trainerAdminDisplayName({
    settlementKind: trainer.settlement_kind,
    firstName: trainer.first_name,
    lastName: trainer.last_name,
    companyName: trainer.company_name,
    email: trainer.email,
  });
}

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
  licenceLabelByMonth?: Map<string, string>;
}): MatrixTrainerRowView {
  const baseRow = {
    trainerId: input.trainer.id,
    displayName: displayNameForTrainer(input.trainer),
    firstName: input.trainer.first_name,
    lastName: input.trainer.last_name,
    companyName: input.trainer.company_name,
    email: input.trainer.email,
    createdAt: input.trainer.created_at,
  };

  if (!input.trainer.first_reporting_month) {
    return {
      ...baseRow,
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
      licenceLabel: input.licenceLabelByMonth?.get(month) ?? "—",
    };
  });

  return {
    ...baseRow,
    monthCells,
  };
}