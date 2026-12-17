import type { WorkshopModelKey } from "@/features/report/domain/workshop-report";
import { ADMIN_BLANK_COMPANY } from "@/features/admin/domain/admin-messages";
import { LICENCE_UNAVAILABLE_MESSAGE } from "@/features/report/domain/report-messages";
import { classifyMonths, type ClassifyMonthsReportInput } from "@/features/report/domain/classify-months";

export const WORKSHOP_EXPORT_CAP = 10_000;
export const WORKSHOP_EXPORT_PAGE_SIZE = 1000;

export const WORKSHOP_EXPORT_V1_HEADERS = [
  "Firma",
  "Placówka",
  "Data realizacji",
  "Model",
  "Liczba dzieci",
  "Godziny",
  "Opłata",
] as const;

/** PRD v2 export list (AD-100), appended after v1 headers. */
export const WORKSHOP_EXPORT_V2_HEADERS = [
  "Data od",
  "Data do",
  "Źródło finansowania",
  "Opis źródła",
  "Numer zlecenia Fundacji",
  "Liczba grup",
  "Klasy",
  "Wiek od",
  "Wiek do",
  "Współprowadzący",
  "Opis zajęć",
  "Oświadczenie",
  "Kto oświadczył",
  "Kiedy oświadczył",
  "Rodzaj",
  "Miejscowość",
  "Kod pocztowy",
  "Województwo",
  "Powiat",
  "Numer RSPO",
  "Strona internetowa",
  "Osoba kontaktowa",
  "Stanowisko",
  "Telefon",
  "E-mail",
] as const;

export const WORKSHOP_EXPORT_HEADERS = [
  ...WORKSHOP_EXPORT_V1_HEADERS,
  ...WORKSHOP_EXPORT_V2_HEADERS,
] as const;

export const WORKSHOP_EXPORT_V1_COLUMN_COUNT = WORKSHOP_EXPORT_V1_HEADERS.length;
export const WORKSHOP_EXPORT_DATE_COLUMN_INDEXES = {
  v1Delivery: 3,
  v2Start: WORKSHOP_EXPORT_V1_COLUMN_COUNT + 1,
  v2End: WORKSHOP_EXPORT_V1_COLUMN_COUNT + 2,
  declarationWhen: WORKSHOP_EXPORT_V1_COLUMN_COUNT + 14,
} as const;
export const WORKSHOP_EXPORT_FEE_COLUMN_INDEX = 7;

export const DECLARATION_YES_LABEL = "Tak";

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
export const DECLARATION_AT_NUM_FMT = "yyyy-mm-dd hh:mm";

export function optionalExportText(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) {
    return "";
  }
  return escapeWorkbookText(trimmed);
}

export function workshopHoursForExport(teachingPeriods: number | null): number | "" {
  if (teachingPeriods === null || teachingPeriods === undefined) {
    return "";
  }
  return teachingPeriods;
}

export function foundationOrderNumberForExport(
  value: string | null | undefined,
  model: WorkshopModelKey,
): string {
  if (model !== "kf") {
    return "";
  }
  return optionalExportText(value);
}

export function fundingDescriptionForExport(
  value: string | null | undefined,
  fundingSourceCode: string | null | undefined,
): string {
  if (fundingSourceCode !== "other") {
    return "";
  }
  return optionalExportText(value);
}

export type DeclarationExportCells = {
  statement: string;
  who: string;
  when: Date | "";
};

export function declarationCellsForExport(
  declarationAt: string | null | undefined,
  companyNameForTrainerColumn: string,
): DeclarationExportCells {
  if (!declarationAt) {
    return { statement: "", who: "", when: "" };
  }
  return {
    statement: escapeWorkbookText(DECLARATION_YES_LABEL),
    who: companyNameForTrainerColumn,
    when: new Date(declarationAt),
  };
}

export function dictionaryLabel(
  map: ReadonlyMap<string, string>,
  code: string | null | undefined,
): string {
  if (!code) {
    return "";
  }
  const label = map.get(code);
  if (!label) {
    return escapeWorkbookText(code);
  }
  return escapeWorkbookText(label);
}

export function countyLabelForExport(
  map: ReadonlyMap<string, string>,
  voivodeshipCode: string | null | undefined,
  countyCode: string | null | undefined,
): string {
  if (!countyCode) {
    return "";
  }
  const key = voivodeshipCode ? `${voivodeshipCode}:${countyCode}` : countyCode;
  const label = map.get(key) ?? map.get(countyCode);
  if (!label) {
    return escapeWorkbookText(countyCode);
  }
  return escapeWorkbookText(label);
}

export function optionalExportNumber(value: number | null | undefined): number | "" {
  if (value === null || value === undefined) {
    return "";
  }
  return value;
}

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