import type { WorkshopModelKey } from "@/features/report/domain/workshop-report";
import { ADMIN_BLANK_COMPANY } from "@/features/admin/domain/admin-messages";
import { LICENCE_UNAVAILABLE_MESSAGE } from "@/features/report/domain/report-messages";
import { classifyMonths, type ClassifyMonthsReportInput } from "@/features/report/domain/classify-months";

export const WORKSHOP_EXPORT_CAP = 10_000;
export const WORKSHOP_EXPORT_PAGE_SIZE = 1000;

const ESCAPE_PREFIX = /^[=+\-@\t\r]/;

export function escapeWorkbookText(value: string): string {
  if (ESCAPE_PREFIX.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function companyNameForExport(name: string | null | undefined): string {
  const trimmed = name?.trim() ?? "";
  if (!trimmed) {
    return escapeWorkbookText(ADMIN_BLANK_COMPANY);
  }
  return escapeWorkbookText(trimmed);
}

export function modelLabelForExport(model: WorkshopModelKey): string {
  switch (model) {
    case "kf":
      return "Zlecenie KF";
    case "own_unpaid":
      return "Własna realizacja — nieodpłatnie";
    case "own_paid":
      return "Własna realizacja — odpłatnie";
    default:
      return "";
  }
}

export function mapOrganizerToModel(
  organizer: string | null,
  ownPricing: string | null,
): WorkshopModelKey {
  if (organizer === "foundation") {
    return "kf";
  }
  if (ownPricing === "paid") {
    return "own_paid";
  }
  return "own_unpaid";
}

/** Excel date cell: UTC midnight for YYYY-MM-DD (REQ-105, architect delta 5). */
export function deliveryDateCellValue(isoDate: string): Date {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export const WORKSHOP_DATE_NUM_FMT = "yyyy-mm-dd";

export function frozenGroszToFeeCell(
  grosz: number | null,
  model: WorkshopModelKey,
): number | string {
  if (model !== "own_paid") {
    return "";
  }
  if (grosz === null) {
    return escapeWorkbookText(LICENCE_UNAVAILABLE_MESSAGE);
  }
  return grosz / 100;
}

export const FEE_NUM_FMT = "0.00";

export type SubmittedReportContext = {
  status: string;
  kind: string;
  month: string;
  trainerId: string;
};

export function assertSubmittedWorkshopReportContext(
  context: SubmittedReportContext,
  reportMonth: string,
): void {
  if (context.month !== reportMonth) {
    throw new Error("export: monthly_reports.month mismatch");
  }
  if (context.trainerId === "") {
    throw new Error("export: missing trainer_id on report embed");
  }
  if (context.status !== "submitted") {
    throw new Error("export: workshop row is not from a submitted report");
  }
  if (context.kind !== "workshops") {
    throw new Error("export: workshop row is not from a workshops report");
  }
}

export type SummaryReportStage = "zero" | "missing" | "draft" | "submitted";

export function summaryStatusLabel(stage: SummaryReportStage): string {
  switch (stage) {
    case "zero":
      return "Zerowy";
    case "missing":
      return "Brak";
    case "draft":
      return "Szkic";
    case "submitted":
      return "Złożony";
  }
}

export function stageForExportSummary(
  report:
    | { kind: string; status: string }
    | null
    | undefined,
): SummaryReportStage {
  if (!report) {
    return "missing";
  }
  if (report.status !== "submitted") {
    return "draft";
  }
  if (report.kind === "zero") {
    return "zero";
  }
  return "submitted";
}

export type SummaryTrainerScopeInput = {
  id: string;
  firstReportingMonth: string | null;
  activationStatus?: string;
};

export function trainerIdsInSummaryScope(input: {
  month: string;
  trainers: SummaryTrainerScopeInput[];
  reportsByTrainerId: Map<string, ClassifyMonthsReportInput[]>;
  reportingStartMonth: string;
  deadlineDay: number;
  now: Date;
}): string[] {
  const inWindow = new Set<string>();
  for (const trainer of input.trainers) {
    if (!trainer.firstReportingMonth) {
      continue;
    }
    const classified = classifyMonths({
      firstReportingMonth: trainer.firstReportingMonth,
      reportingStartMonth: input.reportingStartMonth,
      deadlineDay: input.deadlineDay,
      now: input.now,
      reports: input.reportsByTrainerId.get(trainer.id) ?? [],
    });
    if (classified.some((row) => row.month === input.month)) {
      inWindow.add(trainer.id);
    }
  }

  for (const [trainerId, reports] of input.reportsByTrainerId) {
    if (reports.some((row) => row.month === input.month)) {
      inWindow.add(trainerId);
    }
  }

  return [...inWindow];
}

export function aggregateSummarySums(
  workshops: Array<{
    model: WorkshopModelKey;
    children: number | null;
    teachingPeriods: number | null;
    frozenGrosz: number | null;
  }>,
  stage: SummaryReportStage,
): {
  kfHours: number | "";
  paidChildren: number | "";
  unpaidChildren: number | "";
  licenceSum: number | "";
} {
  if (stage === "missing" || stage === "draft") {
    return { kfHours: "", paidChildren: "", unpaidChildren: "", licenceSum: "" };
  }
  if (stage === "zero") {
    return { kfHours: 0, paidChildren: 0, unpaidChildren: 0, licenceSum: "" };
  }

  let kfHours = 0;
  let paidChildren = 0;
  let unpaidChildren = 0;
  let licenceGrosz = 0;

  for (const w of workshops) {
    if (w.model === "kf") {
      kfHours += w.teachingPeriods ?? 0;
    }
    if (w.model === "own_paid") {
      paidChildren += w.children ?? 0;
      licenceGrosz += w.frozenGrosz ?? 0;
    }
    if (w.model === "own_unpaid") {
      unpaidChildren += w.children ?? 0;
    }
  }

  return {
    kfHours,
    paidChildren,
    unpaidChildren,
    licenceSum: licenceGrosz / 100,
  };
}