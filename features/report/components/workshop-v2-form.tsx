"use client";

import type { Dispatch, SetStateAction } from "react";

import {
  AGE_FROM_LABEL,
  AGE_TO_LABEL,
  CHILDREN_LABEL,
  CLASSES_LABEL,
  CO_TRAINER_LABEL,
  CO_TRAINER_OPTIONAL_HINT,
  COURSE_TEXT_LABEL,
  FACILITY_LABEL,
  FOUNDATION_ORDER_NUMBER_LABEL,
  FUNDING_DESCRIPTION_LABEL,
  FUNDING_SOURCE_LABEL,
  GROUPS_LABEL,
  HOURS_LABEL,
  MODEL_LABEL,
  UPLOAD_HINT,
  WORKSHOP_DATE_END_LABEL,
  WORKSHOP_DATE_START_LABEL,
  WORKSHOP_SECTION_DATES_FACILITY,
  WORKSHOP_SECTION_DESCRIPTION,
  WORKSHOP_SECTION_FILE,
  WORKSHOP_SECTION_MODEL_FUNDING,
  WORKSHOP_SECTION_PARTICIPANTS,
} from "@/features/report/domain/report-messages";
import {
  MODEL_SELECT_LABELS,
  type WorkshopModelKey,
} from "@/features/report/domain/workshop-report";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { NativeSelect } from "@/components/base/select/select-native";
import { TextArea } from "@/lib/ui/components/base/textarea/textarea";

export type WorkshopDraftState = {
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
  file: File | null;
};

type FacilityOption = { id: string; name: string; incomplete?: boolean };
type FundingOption = { code: string; label: string; requiresDescription: boolean };

type Props = {
  draft: WorkshopDraftState;
  setDraft: Dispatch<SetStateAction<WorkshopDraftState>>;
  facilities: FacilityOption[];
  fundingSources: FundingOption[];
  showFile: boolean;
  uploading: boolean;
  pending: boolean;
  onUpload: () => void;
  existingDocumentName?: string | null;
};

export function WorkshopV2Form({
  draft,
  setDraft,
  facilities,
  fundingSources,
  showFile,
  uploading,
  pending,
  onUpload,
  existingDocumentName,
}: Props) {
  const showFundingDescription =
    draft.fundingSourceCode === "other" ||
    fundingSources.find((f) => f.code === draft.fundingSourceCode)?.requiresDescription;

  return (
    <div className="workshop-form space-y-4" data-testid="workshop-v2-form">
      <fieldset className="space-y-3 border-0 p-0">
        <legend className="text-md font-semibold text-primary">{WORKSHOP_SECTION_DATES_FACILITY}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={WORKSHOP_DATE_START_LABEL}
            type="date"
            value={draft.deliveryDate}
            onChange={(value) => setDraft((d) => ({ ...d, deliveryDate: value }))}
          />
          <Input
            label={WORKSHOP_DATE_END_LABEL}
            type="date"
            value={draft.deliveryEndDate}
            onChange={(value) => setDraft((d) => ({ ...d, deliveryEndDate: value }))}
          />
        </div>
        <NativeSelect
          label={FACILITY_LABEL}
          value={draft.facilityId}
          options={facilities.map((f) => ({
            label: f.incomplete ? `${f.name} — Niekompletna` : f.name,
            value: f.id,
          }))}
          onChange={(e) => setDraft((d) => ({ ...d, facilityId: e.target.value }))}
        />
      </fieldset>

      <fieldset className="space-y-3 border-0 p-0">
        <legend className="text-md font-semibold text-primary">{WORKSHOP_SECTION_MODEL_FUNDING}</legend>
        <NativeSelect
          label={MODEL_LABEL}
          value={draft.model}
          options={(
            ["kf", "own_unpaid", "own_paid"] as const
          ).map((value) => ({
            label: MODEL_SELECT_LABELS[value],
            value,
          }))}
          onChange={(e) => {
            const model = e.target.value as WorkshopModelKey;
            setDraft((d) => ({
              ...d,
              model,
              foundationOrderNumber: model === "kf" ? d.foundationOrderNumber : "",
            }));
          }}
        />
        <NativeSelect
          label={FUNDING_SOURCE_LABEL}
          value={draft.fundingSourceCode}
          options={[
            { label: "Wybierz źródło", value: "" },
            ...fundingSources.map((f) => ({ label: f.label, value: f.code })),
          ]}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              fundingSourceCode: e.target.value,
              fundingDescription: e.target.value === "other" ? d.fundingDescription : "",
            }))
          }
        />
        {showFundingDescription && (
          <Input
            label={FUNDING_DESCRIPTION_LABEL}
            value={draft.fundingDescription}
            onChange={(value) => setDraft((d) => ({ ...d, fundingDescription: value }))}
          />
        )}
        {draft.model === "kf" && (
          <Input
            label={FOUNDATION_ORDER_NUMBER_LABEL}
            value={draft.foundationOrderNumber}
            onChange={(value) => setDraft((d) => ({ ...d, foundationOrderNumber: value }))}
          />
        )}
      </fieldset>

      <fieldset className="space-y-3 border-0 p-0">
        <legend className="text-md font-semibold text-primary">{WORKSHOP_SECTION_PARTICIPANTS}</legend>
        <Input
          label={GROUPS_LABEL}
          type="number"
          value={draft.groupCount}
          onChange={(value) => setDraft((d) => ({ ...d, groupCount: value }))}
        />
        <Input
          label={HOURS_LABEL}
          type="number"
          value={draft.teachingPeriods}
          onChange={(value) => setDraft((d) => ({ ...d, teachingPeriods: value }))}
        />
        <Input
          label={CLASSES_LABEL}
          value={draft.classes}
          onChange={(value) => setDraft((d) => ({ ...d, classes: value }))}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={AGE_FROM_LABEL}
            type="number"
            value={draft.ageFrom}
            onChange={(value) => setDraft((d) => ({ ...d, ageFrom: value }))}
          />
          <Input
            label={AGE_TO_LABEL}
            type="number"
            value={draft.ageTo}
            onChange={(value) => setDraft((d) => ({ ...d, ageTo: value }))}
          />
        </div>
        <Input
          label={CHILDREN_LABEL}
          type="number"
          value={draft.children}
          onChange={(value) => setDraft((d) => ({ ...d, children: value }))}
        />
        <Input
          label={`${CO_TRAINER_LABEL} (${CO_TRAINER_OPTIONAL_HINT})`}
          value={draft.coTrainerText}
          onChange={(value) => setDraft((d) => ({ ...d, coTrainerText: value }))}
        />
      </fieldset>

      <fieldset className="space-y-3 border-0 p-0">
        <legend className="text-md font-semibold text-primary">{WORKSHOP_SECTION_DESCRIPTION}</legend>
        <TextArea
          label={COURSE_TEXT_LABEL}
          value={draft.courseText}
          maxLength={2000}
          onChange={(value) => setDraft((d) => ({ ...d, courseText: value }))}
        />
        <p className="text-right text-xs text-secondary">{draft.courseText.length} / 2000</p>
      </fieldset>

      {showFile && (
        <fieldset className="space-y-3 border-0 p-0">
          <legend className="text-md font-semibold text-primary">{WORKSHOP_SECTION_FILE}</legend>
          <p className="text-sm text-secondary">{UPLOAD_HINT}</p>
          {existingDocumentName && (
            <p className="text-sm text-primary">Plik: {existingDocumentName}</p>
          )}
          <input
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            disabled={uploading || pending}
            onChange={(e) =>
              setDraft((d) => ({ ...d, file: e.target.files?.[0] ?? null }))
            }
          />
          <Button
            type="button"
            isDisabled={!draft.file || uploading || pending}
            onClick={onUpload}
          >
            Wybierz plik
          </Button>
        </fieldset>
      )}
    </div>
  );
}

export function emptyWorkshopDraft(defaultFacility: string): WorkshopDraftState {
  return {
    facilityId: defaultFacility,
    model: "own_unpaid",
    deliveryDate: "",
    deliveryEndDate: "",
    fundingSourceCode: "",
    fundingDescription: "",
    foundationOrderNumber: "",
    groupCount: "",
    teachingPeriods: "",
    classes: "",
    ageFrom: "",
    ageTo: "",
    children: "",
    coTrainerText: "",
    courseText: "",
    file: null,
  };
}

export function draftFromWorkshopView(
  workshop: {
    facilityId: string;
    model: WorkshopModelKey;
    deliveryDate: string | null;
    deliveryEndDate: string | null;
    fundingSourceCode: string | null;
    fundingDescription: string | null;
    foundationOrderNumber: string | null;
    groupCount: number | null;
    teachingPeriods: number | null;
    classes: string | null;
    ageFrom: number | null;
    ageTo: number | null;
    children: number | null;
    coTrainerText: string | null;
    courseText: string | null;
  },
  defaultFacility: string,
): WorkshopDraftState {
  return {
    facilityId: workshop.facilityId || defaultFacility,
    model: workshop.model,
    deliveryDate: workshop.deliveryDate?.slice(0, 10) ?? "",
    deliveryEndDate: workshop.deliveryEndDate?.slice(0, 10) ?? "",
    fundingSourceCode: workshop.fundingSourceCode ?? "",
    fundingDescription: workshop.fundingDescription ?? "",
    foundationOrderNumber: workshop.foundationOrderNumber ?? "",
    groupCount: workshop.groupCount !== null ? String(workshop.groupCount) : "",
    teachingPeriods: workshop.teachingPeriods !== null ? String(workshop.teachingPeriods) : "",
    classes: workshop.classes ?? "",
    ageFrom: workshop.ageFrom !== null ? String(workshop.ageFrom) : "",
    ageTo: workshop.ageTo !== null ? String(workshop.ageTo) : "",
    children: workshop.children !== null ? String(workshop.children) : "",
    coTrainerText: workshop.coTrainerText ?? "",
    courseText: workshop.courseText ?? "",
    file: null,
  };
}

export function parseDraftNumbers(draft: WorkshopDraftState) {
  const parseOptionalInt = (value: string): number | null => {
    const trimmed = value.trim();
    if (trimmed === "") {
      return null;
    }
    const n = Number(trimmed);
    return Number.isFinite(n) ? Math.trunc(n) : null;
  };

  return {
    children: parseOptionalInt(draft.children),
    teachingPeriods: parseOptionalInt(draft.teachingPeriods),
    groupCount: parseOptionalInt(draft.groupCount),
    ageFrom: parseOptionalInt(draft.ageFrom),
    ageTo: parseOptionalInt(draft.ageTo),
  };
}

export function buildSavePayload(
  draft: WorkshopDraftState,
  context: {
    reportMonth: string;
    reportId?: string;
    reportVersion?: number;
    workshopId?: string;
    version?: number;
  },
) {
  const numbers = parseDraftNumbers(draft);
  return {
    reportMonth: context.reportMonth,
    reportId: context.reportId,
    reportVersion: context.reportVersion,
    workshopId: context.workshopId,
    version: context.version,
    facilityId: draft.facilityId,
    model: draft.model,
    deliveryDate: draft.deliveryDate,
    deliveryEndDate: draft.deliveryEndDate,
    fundingSourceCode: draft.fundingSourceCode,
    fundingDescription: draft.fundingDescription,
    foundationOrderNumber: draft.foundationOrderNumber,
    classes: draft.classes,
    coTrainerText: draft.coTrainerText,
    courseText: draft.courseText,
    ...numbers,
  };
}