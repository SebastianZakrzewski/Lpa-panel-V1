import { assessFacilityCompleteness } from "@/features/facilities/domain/facility-profile";
import type { FacilityKind } from "@/features/facilities/domain/facility-kind";

import { LICENCE_UNAVAILABLE_MESSAGE } from "./report-messages";

export type WorkshopModelKey = "kf" | "own_unpaid" | "own_paid";

export type WorkshopModelFields = {
  model: WorkshopModelKey;
  children: number | null;
  teachingPeriods: number | null;
};

export type WorkshopGap = {
  workshopLabel: string;
  missing: string;
};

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

export function isDateInReportMonth(
  isoDate: string,
  reportMonthIso: string,
): boolean {
  const d = isoDate.slice(0, 10);
  const month = reportMonthIso.slice(0, 7);
  return d.startsWith(month);
}

export function normalizeOneDayDates(deliveryDate: string): {
  deliveryDate: string;
  deliveryEndDate: string;
} {
  const day = deliveryDate.slice(0, 10);
  return { deliveryDate: day, deliveryEndDate: day };
}

export type FacilityCompletenessInput = {
  name: string | null;
  kind: string | null;
  city: string | null;
  postalCode: string | null;
  phone: string | null;
  email: string | null;
};

function kindForSubmitGapCheck(kind: string | null): FacilityKind | null {
  if (kind === "school" || kind === "organization") {
    return kind;
  }
  // E08-02 dictionary codes (e.g. primary_school) satisfy “rodzaj” for client gap UI (v1 contact rule).
  if (kind !== null && kind.trim() !== "") {
    return "school";
  }
  return null;
}

export function isFacilityCompleteForSubmit(input: FacilityCompletenessInput): boolean {
  const kind = kindForSubmitGapCheck(input.kind);
  const emailShapeValid =
    input.email === null ||
    input.email === "" ||
    (!input.email.includes(" ") &&
      input.email.split("@").length === 2 &&
      input.email.split("@")[0]!.length > 0 &&
      input.email.split("@")[1]!.length > 0);

  return assessFacilityCompleteness({
    name: input.name,
    kind,
    city: input.city,
    postalCode: input.postalCode,
    phone: input.phone,
    email: input.email,
    emailShapeValid,
  }).isComplete;
}

export function buildSubmitGaps(input: {
  workshops: Array<{
    id: string;
    label: string;
    model: WorkshopModelKey;
    hasFile: boolean;
    facility: FacilityCompletenessInput;
  }>;
  hasZeroChoice: boolean;
  hasAnyWorkshop: boolean;
}): WorkshopGap[] {
  const gaps: WorkshopGap[] = [];

  if (!input.hasAnyWorkshop && !input.hasZeroChoice) {
    gaps.push({
      workshopLabel: "Raport",
      missing: "dodaj warsztat lub wybierz brak warsztatów w tym miesiącu",
    });
    return gaps;
  }

  for (const w of input.workshops) {
    if (!isFacilityCompleteForSubmit(w.facility)) {
      gaps.push({
        workshopLabel: w.label,
        missing: "uzupełnij placówkę",
      });
    }
    if (modelRequiresFile(w.model) && !w.hasFile) {
      gaps.push({
        workshopLabel: w.label,
        missing: "dodaj plik potwierdzenia",
      });
    }
  }

  return gaps;
}

export function canSubmitReport(gaps: WorkshopGap[]): boolean {
  return gaps.length === 0;
}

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
  const fieldErrors: Record<string, string> = {};

  if (!isDateInReportMonth(input.deliveryDate, input.reportMonth)) {
    fieldErrors.deliveryDate = "Data musi mieścić się w miesiącu raportu.";
  }
  if (!isDateInReportMonth(input.deliveryEndDate, input.reportMonth)) {
    fieldErrors.deliveryEndDate = "Data musi mieścić się w miesiącu raportu.";
  }

  if (input.model === "kf") {
    if (input.teachingPeriods === null || input.teachingPeriods < 1) {
      fieldErrors.teachingPeriods = "Podaj liczbę lekcji.";
    }
    if (input.children === null || input.children < 1) {
      fieldErrors.children = "Podaj liczbę dzieci (co najmniej 1).";
    }
  }

  if (modelRequiresChildren(input.model) && input.model !== "kf") {
    if (input.children === null || input.children < 1) {
      fieldErrors.children = "Podaj liczbę dzieci (co najmniej 1).";
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }
  return { ok: true };
}