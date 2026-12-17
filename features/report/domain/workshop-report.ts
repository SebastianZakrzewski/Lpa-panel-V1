import {
  type FacilityLaunchCompletenessInput,
  isFacilityLaunchComplete,
} from "@/features/facilities/domain/facility-launch-completeness";

import {
  CHILDREN_LABEL,
  CLASSES_LABEL,
  COURSE_TEXT_LABEL,
  FUNDING_DESCRIPTION_LABEL,
  FUNDING_SOURCE_LABEL,
  GAP_ADD_WORKSHOP_OR_ZERO,
  GAP_FILE_MESSAGE,
  GAP_INCOMPLETE_FACILITY_SUFFIX,
  GAP_TRUTH_DECLARATION,
  GROUPS_LABEL,
  INSERT_NO_OPEN_OBLIGATION_MONTH_MESSAGE,
  LICENCE_UNAVAILABLE_MESSAGE,
  TRUTH_CHECKBOX_LABEL,
  WORKSHOP_DATE_END_LABEL,
  WORKSHOP_DATE_START_LABEL,
} from "./report-messages";

export type WorkshopModelKey = "kf" | "own_unpaid" | "own_paid";

export type WorkshopModelFields = {
  model: WorkshopModelKey;
  children: number | null;
  teachingPeriods: number | null;
};

export type WorkshopGap = {
  workshopLabel: string;
  missing: string;
  kind: "field" | "facility" | "file" | "declaration" | "month";
};

export type WorkshopV2SubmitInput = {
  label: string;
  model: WorkshopModelKey;
  hasFile: boolean;
  facility: FacilityCompletenessInput;
  facilityName: string;
  teachingPeriods: number | null;
  deliveryDate: string | null;
  deliveryEndDate: string | null;
  fundingSourceCode: string | null;
  fundingDescription: string | null;
  groupCount: number | null;
  classes: string | null;
  ageFrom: number | null;
  ageTo: number | null;
  children: number | null;
  courseText: string | null;
};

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

export function mapModelToOrganizer(
  model: WorkshopModelKey,
): { organizer: "foundation" | "own"; ownPricing: "unpaid" | "paid" | null } {
  if (model === "kf") {
    return { organizer: "foundation", ownPricing: null };
  }
  if (model === "own_unpaid") {
    return { organizer: "own", ownPricing: "unpaid" };
  }
  return { organizer: "own", ownPricing: "paid" };
}

export function parseWorkshopModel(value: string): WorkshopModelKey | null {
  if (value === "kf" || value === "own_unpaid" || value === "own_paid") {
    return value;
  }
  return null;
}

export function modelRequiresChildren(model: WorkshopModelKey): boolean {
  return model === "own_unpaid" || model === "own_paid" || model === "kf";
}

export function modelRequiresFile(model: WorkshopModelKey): boolean {
  return model === "own_unpaid" || model === "own_paid";
}

export function isLicenceLineApplicable(model: WorkshopModelKey): boolean {
  return model === "own_paid";
}

export function formatLicencePln(amountGrosz: number | null): string {
  if (amountGrosz === null) {
    return LICENCE_UNAVAILABLE_MESSAGE;
  }
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountGrosz / 100);
}

export function formatWorkshopDate(isoDate: string | null | undefined): string {
  if (isoDate === null || isoDate === undefined || isoDate.trim() === "") {
    return "—";
  }
  return isoDate.slice(0, 10);
}

export function formatWorkshopTerminRange(
  start: string | null | undefined,
  end: string | null | undefined,
): string {
  return `${formatWorkshopDate(start)} – ${formatWorkshopDate(end)}`;
}

export function isDateInReportMonth(
  isoDate: string,
  reportMonthIso: string,
): boolean {
  const d = isoDate.slice(0, 10);
  const month = reportMonthIso.slice(0, 7);
  return d.startsWith(month);
}

export function normalizeCoTrainerText(value: string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export function normalizeOptionalText(value: string | null | undefined): string | null {
  return normalizeCoTrainerText(value);
}

export function normalizeOptionalDate(value: string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed === "") {
    return null;
  }
  return trimmed.slice(0, 10);
}

/** Report month follows delivery start when set; otherwise the editor shell month from the URL. */
export const REPORT_MONTH_MISMATCH_MESSAGE =
  "Data musi mieścić się w miesiącu raportu." as const;

/** Rejects client payload month that does not match the persisted workshop row (INV-11). */
export function validateStoredReportMonthOnUpdate(
  clientReportMonth: string,
  storedReportMonth: string,
): { ok: true } | { ok: false; fieldErrors: Record<string, string> } {
  if (clientReportMonth !== storedReportMonth) {
    return {
      ok: false,
      fieldErrors: { deliveryDate: REPORT_MONTH_MISMATCH_MESSAGE },
    };
  }
  return { ok: true };
}

/** @deprecated Prefer resolveWorkshopInsertReportMonth for insert paths (W2). */
export function resolveWorkshopReportMonth(
  deliveryDate: string | null | undefined,
  fallbackReportMonth: string,
): string {
  const resolved = resolveWorkshopInsertReportMonth(deliveryDate, [fallbackReportMonth]);
  if (resolved.ok) {
    return resolved.reportMonth;
  }
  return fallbackReportMonth;
}

/**
 * W2 — on insert: delivery-start month when that month is open for obligation,
 * else the newest open non-future obligation month (server-side list only).
 * `openObligationMonthIsos` must be sorted newest-first (see listOpenMonthsForPicker).
 */
export type ResolveWorkshopInsertReportMonthResult =
  | { ok: true; reportMonth: string }
  | { ok: false; reason: "no_open_month"; fieldErrors: Record<string, string> }
  | { ok: false; reason: "delivery_month_not_open" };

export function resolveWorkshopInsertReportMonth(
  deliveryDate: string | null | undefined,
  openObligationMonthIsos: readonly string[],
): ResolveWorkshopInsertReportMonthResult {
  if (openObligationMonthIsos.length === 0) {
    return {
      ok: false,
      reason: "no_open_month",
      fieldErrors: { reportMonth: INSERT_NO_OPEN_OBLIGATION_MONTH_MESSAGE },
    };
  }
  const newestOpen = openObligationMonthIsos[0]!;
  const deliveryNorm = normalizeOptionalDate(deliveryDate);
  if (deliveryNorm) {
    const deliveryMonth = `${deliveryNorm.slice(0, 7)}-01`;
    if (openObligationMonthIsos.includes(deliveryMonth)) {
      return { ok: true, reportMonth: deliveryMonth };
    }
    return { ok: false, reason: "delivery_month_not_open" };
  }
  return { ok: true, reportMonth: newestOpen };
}

export type FacilityCompletenessInput = FacilityLaunchCompletenessInput;

export function isFacilityCompleteForSubmit(input: FacilityCompletenessInput): boolean {
  return isFacilityLaunchComplete(input);
}

export const WORKSHOP_CLASSES_MAX_LENGTH = 2000;
export const WORKSHOP_COURSE_TEXT_MAX_LENGTH = 2000;
export const WORKSHOP_FUNDING_DESCRIPTION_MAX_LENGTH = 200;
export const WORKSHOP_CO_TRAINER_MAX_LENGTH = 200;

function trimmedLength(value: string | null): number {
  if (value === null) {
    return 0;
  }
  return value.trim().length;
}

export function collectWorkshopSubmitFieldGaps(workshop: WorkshopV2SubmitInput): WorkshopGap[] {
  const gaps: WorkshopGap[] = [];
  const label = workshop.label;

  if (!isFacilityCompleteForSubmit(workshop.facility)) {
    gaps.push({
      workshopLabel: label,
      missing: `${workshop.facilityName} ${GAP_INCOMPLETE_FACILITY_SUFFIX}`,
      kind: "facility",
    });
  }

  if (modelRequiresFile(workshop.model) && !workshop.hasFile) {
    gaps.push({
      workshopLabel: label,
      missing: GAP_FILE_MESSAGE,
      kind: "file",
    });
  }

  if (workshop.deliveryDate === null) {
    gaps.push({ workshopLabel: label, missing: WORKSHOP_DATE_START_LABEL, kind: "field" });
  }
  if (workshop.deliveryEndDate === null) {
    gaps.push({ workshopLabel: label, missing: WORKSHOP_DATE_END_LABEL, kind: "field" });
  }

  if (workshop.fundingSourceCode === null || workshop.fundingSourceCode.trim() === "") {
    gaps.push({ workshopLabel: label, missing: FUNDING_SOURCE_LABEL, kind: "field" });
  } else if (workshop.fundingSourceCode === "other") {
    const descLen = trimmedLength(workshop.fundingDescription);
    if (descLen < 1) {
      gaps.push({ workshopLabel: label, missing: FUNDING_DESCRIPTION_LABEL, kind: "field" });
    } else if (descLen > WORKSHOP_FUNDING_DESCRIPTION_MAX_LENGTH) {
      gaps.push({ workshopLabel: label, missing: FUNDING_DESCRIPTION_LABEL, kind: "field" });
    }
  }

  if (workshop.teachingPeriods === null || workshop.teachingPeriods < 1) {
    gaps.push({
      workshopLabel: label,
      missing: "Liczba godzin (1 godzina = lekcja 45 minut)",
      kind: "field",
    });
  }

  if (workshop.groupCount === null || workshop.groupCount < 1) {
    gaps.push({ workshopLabel: label, missing: GROUPS_LABEL, kind: "field" });
  }

  const classesLen = trimmedLength(workshop.classes);
  if (classesLen < 1 || classesLen > WORKSHOP_CLASSES_MAX_LENGTH) {
    gaps.push({ workshopLabel: label, missing: CLASSES_LABEL, kind: "field" });
  }

  if (workshop.ageFrom === null || workshop.ageFrom < 1 || workshop.ageFrom > 99) {
    gaps.push({ workshopLabel: label, missing: "Wiek od", kind: "field" });
  }
  if (workshop.ageTo === null || workshop.ageTo < 1 || workshop.ageTo > 99) {
    gaps.push({ workshopLabel: label, missing: "Wiek do", kind: "field" });
  }
  if (
    workshop.ageFrom !== null &&
    workshop.ageTo !== null &&
    workshop.ageFrom > workshop.ageTo
  ) {
    gaps.push({ workshopLabel: label, missing: "Wiek od", kind: "field" });
  }

  if (modelRequiresChildren(workshop.model) && (workshop.children === null || workshop.children < 1)) {
    gaps.push({ workshopLabel: label, missing: CHILDREN_LABEL, kind: "field" });
  }

  const courseLen = trimmedLength(workshop.courseText);
  if (courseLen < 1 || courseLen > WORKSHOP_COURSE_TEXT_MAX_LENGTH) {
    gaps.push({ workshopLabel: label, missing: COURSE_TEXT_LABEL, kind: "field" });
  }

  return gaps;
}

export function buildSubmitGaps(input: {
  workshops: WorkshopV2SubmitInput[];
  hasZeroChoice: boolean;
  hasAnyWorkshop: boolean;
  includeDeclarationGap?: boolean;
}): WorkshopGap[] {
  const gaps: WorkshopGap[] = [];

  if (!input.hasAnyWorkshop && !input.hasZeroChoice) {
    gaps.push({
      workshopLabel: "Raport",
      missing: GAP_ADD_WORKSHOP_OR_ZERO,
      kind: "month",
    });
    return gaps;
  }

  for (const w of input.workshops) {
    gaps.push(...collectWorkshopSubmitFieldGaps(w));
  }

  if (input.includeDeclarationGap !== false) {
    gaps.push({
      workshopLabel: "Raport",
      missing: GAP_TRUTH_DECLARATION,
      kind: "declaration",
    });
  }

  return gaps;
}

export function canSubmitReport(gaps: WorkshopGap[]): boolean {
  return gaps.filter((g) => g.kind !== "declaration").length === 0;
}

export function validateWorkshopDraftDates(input: {
  deliveryDate: string | null;
  deliveryEndDate: string | null;
  reportMonth: string;
}):
  | { ok: true; deliveryDate: string | null; deliveryEndDate: string | null }
  | { ok: false; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};
  const deliveryDate = normalizeOptionalDate(input.deliveryDate);
  const deliveryEndDate = normalizeOptionalDate(input.deliveryEndDate);

  if (deliveryDate !== null && !isDateInReportMonth(deliveryDate, input.reportMonth)) {
    fieldErrors.deliveryDate = "Data musi mieścić się w miesiącu raportu.";
  }
  if (deliveryEndDate !== null && !isDateInReportMonth(deliveryEndDate, input.reportMonth)) {
    fieldErrors.deliveryEndDate = "Data musi mieścić się w miesiącu raportu.";
  }

  if (
    deliveryDate !== null &&
    deliveryEndDate !== null &&
    deliveryEndDate < deliveryDate
  ) {
    fieldErrors.deliveryEndDate = "Data zakończenia nie może być wcześniejsza niż data rozpoczęcia.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }
  return { ok: true, deliveryDate, deliveryEndDate };
}

/** @deprecated Use validateWorkshopDraftDates — kept for transitional tests naming */
export function validateWorkshopFields(input: {
  model: WorkshopModelKey;
  children: number | null;
  teachingPeriods: number | null;
  deliveryDate: string;
  deliveryEndDate: string;
  reportMonth: string;
}):
  | { ok: true }
  | { ok: false; fieldErrors: Record<string, string> } {
  const dates = validateWorkshopDraftDates({
    deliveryDate: input.deliveryDate,
    deliveryEndDate: input.deliveryEndDate,
    reportMonth: input.reportMonth,
  });
  if (!dates.ok) {
    return dates;
  }
  return { ok: true };
}

export const MODEL_SELECT_LABELS: Record<WorkshopModelKey, string> = {
  kf: "Zlecenie KF",
  own_unpaid: "Realizacja własna nieodpłatna",
  own_paid: "Realizacja własna odpłatna",
};

/** Label shown in submit dialog gap copy; same text as checkbox (FR-91). */
export { TRUTH_CHECKBOX_LABEL };