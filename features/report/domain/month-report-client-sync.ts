import { isMonthReportSubmitEnabled } from "@/features/report/domain/month-report-submit";
import type { MonthReportPageData } from "@/features/report/server/load-month-report-page";
import {
  buildSubmitGaps,
  type FacilityCompletenessInput,
  type WorkshopV2SubmitInput,
} from "@/features/report/domain/workshop-report";

import { parseDraftNumbers } from "@/features/report/domain/workshop-draft-numbers";
import type { WorkshopModelKey } from "@/features/report/domain/workshop-report";

function facilityInputForGapCheck(facilityComplete: boolean): FacilityCompletenessInput {
  if (facilityComplete) {
    return {
      name: "complete",
      kind: "primary_school",
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: "mazowieckie",
      archivedAt: null,
    };
  }
  return {
    name: null,
    kind: null,
    city: null,
    postalCode: null,
    voivodeshipCode: null,
    archivedAt: null,
  };
}

export function workshopViewsToGapInputs(
  workshops: MonthReportPageData["workshops"],
): WorkshopV2SubmitInput[] {
  return workshops.map((workshop) => ({
    label: workshop.stackLabel,
    model: workshop.model,
    hasFile: Boolean(workshop.documentName),
    facility: facilityInputForGapCheck(workshop.facilityComplete),
    facilityName: workshop.facilityName || workshop.stackLabel,
    teachingPeriods: workshop.teachingPeriods,
    deliveryDate: workshop.deliveryDate,
    deliveryEndDate: workshop.deliveryEndDate,
    fundingSourceCode: workshop.fundingSourceCode,
    fundingDescription: workshop.fundingDescription,
    groupCount: workshop.groupCount,
    classes: workshop.classes,
    ageFrom: workshop.ageFrom,
    ageTo: workshop.ageTo,
    children: workshop.children,
    courseText: workshop.courseText,
  }));
}

export function computeClientMonthReportGaps(input: {
  workshops: MonthReportPageData["workshops"];
  reportKind: MonthReportPageData["reportKind"];
  status: MonthReportPageData["status"];
}): { gaps: MonthReportPageData["gaps"]; submitEnabled: boolean } {
  const hasZeroChoice = input.reportKind === "zero";
  const gaps =
    input.reportKind === "zero"
      ? buildSubmitGaps({
          workshops: [],
          hasZeroChoice: true,
          hasAnyWorkshop: false,
        })
      : buildSubmitGaps({
          workshops: workshopViewsToGapInputs(input.workshops),
          hasZeroChoice,
          hasAnyWorkshop: input.workshops.length > 0,
        });

  return {
    gaps,
    submitEnabled: isMonthReportSubmitEnabled(input.status, gaps),
  };
}

type FacilityOption = { id: string; name: string; incomplete?: boolean };

type DraftSnapshot = {
  facilityId: string;
  model: WorkshopModelKey;
  deliveryDate: string;
  deliveryEndDate: string;
  fundingSourceCode: string;
  fundingDescription: string;
  foundationOrderNumber: string;
  groupCount: string;
  teachingPeriods: string;
  classes: string;
  ageFrom: string;
  ageTo: string;
  children: string;
  coTrainerText: string;
  courseText: string;
};

export function upsertWorkshopViewFromDraft(input: {
  workshops: MonthReportPageData["workshops"];
  draft: DraftSnapshot;
  facilities: FacilityOption[];
  workshopId: string;
  workshopVersion: number;
  clearDocument?: boolean;
  documentName?: string | null;
}): MonthReportPageData["workshops"] {
  const numbers = parseDraftNumbers(input.draft);
  const facility = input.facilities.find((row) => row.id === input.draft.facilityId);
  const facilityName = facility?.name ?? "";
  const facilityComplete = facility ? !facility.incomplete : false;
  const existing = input.workshops.find((row) => row.id === input.workshopId);
  const stackLabel = existing?.stackLabel ?? `Warsztat ${input.workshops.length + 1}`;

  let documentName = input.documentName !== undefined ? input.documentName : existing?.documentName ?? null;
  if (input.clearDocument) {
    documentName = null;
  }

  const next: MonthReportPageData["workshops"][number] = {
    id: input.workshopId,
    version: input.workshopVersion,
    stackLabel,
    facilityId: input.draft.facilityId,
    facilityName,
    facilityComplete,
    model: input.draft.model,
    children: numbers.children,
    teachingPeriods: numbers.teachingPeriods,
    deliveryDate: input.draft.deliveryDate || null,
    deliveryEndDate: input.draft.deliveryEndDate || null,
    fundingSourceCode: input.draft.fundingSourceCode.trim() || null,
    fundingDescription: input.draft.fundingDescription.trim() || null,
    foundationOrderNumber: input.draft.foundationOrderNumber.trim() || null,
    groupCount: numbers.groupCount,
    classes: input.draft.classes.trim() || null,
    ageFrom: numbers.ageFrom,
    ageTo: numbers.ageTo,
    coTrainerText: input.draft.coTrainerText.trim() || null,
    courseText: input.draft.courseText.trim() || null,
    licenceLine: existing?.licenceLine ?? null,
    documentName,
  };

  if (existing) {
    return input.workshops.map((row) => (row.id === input.workshopId ? next : row));
  }
  return [...input.workshops, next];
}