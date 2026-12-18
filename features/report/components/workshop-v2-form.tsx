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
import { parseDraftNumbers } from "@/features/report/domain/workshop-draft-numbers";
import {
  MODEL_SELECT_LABELS,
  type WorkshopModelKey,
} from "@/features/report/domain/workshop-report";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { TrainerHubDateField } from "@/features/report/components/trainer-hub-date-field";
import { TrainerHubDropdown } from "@/features/report/components/trainer-hub-dropdown";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_FORM_BAR_CLASS,
  TRAINER_HUB_FORM_BAR_INNER_CLASS,
  TRAINER_HUB_QUIET_FIELDS_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { TextArea } from "@/lib/ui/components/base/textarea/textarea";
import { cx } from "@/utils/cx";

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
  onSave: () => void;
  onCancel: () => void;
  existingDocumentName?: string | null;
  attachedConfirmationName?: string | null;
};

const workshopSectionClassName =
  "grid gap-4 border-0 p-0 md:grid-cols-[224px_minmax(0,1fr)] md:items-start md:gap-8";
const workshopFieldsClassName = "flex flex-col gap-5";
const workshopSectionTitleClassName = "text-sm font-medium leading-5 text-primary";

export function WorkshopV2Form({
  draft,
  setDraft,
  facilities,
  fundingSources,
  showFile,
  uploading,
  pending,
  onUpload,
  onSave,
  onCancel,
  existingDocumentName,
  attachedConfirmationName,
}: Props) {
  const showFundingDescription =
    draft.fundingSourceCode === "other" ||
    fundingSources.find((f) => f.code === draft.fundingSourceCode)?.requiresDescription;

  return (
    <div
      className={cx("workshop-form flex flex-col gap-8 pb-20", TRAINER_HUB_QUIET_FIELDS_CLASS)}
      data-testid="workshop-v2-form"
    >
      <section className={workshopSectionClassName}>
        <h2 className={workshopSectionTitleClassName}>{WORKSHOP_SECTION_DATES_FACILITY}</h2>
        <div className={workshopFieldsClassName}>
          <TrainerHubDateField
            label={WORKSHOP_DATE_START_LABEL}
            value={draft.deliveryDate}
            onChange={(value) => setDraft((d) => ({ ...d, deliveryDate: value }))}
          />
          <TrainerHubDateField
            label={WORKSHOP_DATE_END_LABEL}
            value={draft.deliveryEndDate}
            onChange={(value) => setDraft((d) => ({ ...d, deliveryEndDate: value }))}
          />
          <TrainerHubDropdown
            label={FACILITY_LABEL}
            value={draft.facilityId}
            options={facilities.map((f) => ({
              label: f.incomplete ? `${f.name} — Niekompletna` : f.name,
              value: f.id,
            }))}
            onChange={(next) => setDraft((d) => ({ ...d, facilityId: next }))}
            searchPlaceholder="Szukaj placówki"
            emptyLabel="Brak placówek."
          />
        </div>
      </section>

      <section className={workshopSectionClassName}>
        <h2 className={workshopSectionTitleClassName}>{WORKSHOP_SECTION_MODEL_FUNDING}</h2>
        <div className={workshopFieldsClassName}>
        <TrainerHubDropdown
          label={MODEL_LABEL}
          value={draft.model}
          options={(
            ["kf", "own_unpaid", "own_paid"] as const
          ).map((value) => ({
            label: MODEL_SELECT_LABELS[value],
            value,
          }))}
          onChange={(next) => {
            const model = next as WorkshopModelKey;
            setDraft((d) => ({
              ...d,
              model,
              foundationOrderNumber: model === "kf" ? d.foundationOrderNumber : "",
            }));
          }}
          searchPlaceholder="Szukaj modelu"
        />
        <TrainerHubDropdown
          label={FUNDING_SOURCE_LABEL}
          value={draft.fundingSourceCode}
          options={[
            { label: "Wybierz źródło", value: "" },
            ...fundingSources.map((f) => ({ label: f.label, value: f.code })),
          ]}
          onChange={(next) =>
            setDraft((d) => ({
              ...d,
              fundingSourceCode: next,
              fundingDescription: next === "other" ? d.fundingDescription : "",
            }))
          }
          searchPlaceholder="Szukaj źródła"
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
        </div>
      </section>

      <section className={workshopSectionClassName}>
        <h2 className={workshopSectionTitleClassName}>{WORKSHOP_SECTION_PARTICIPANTS}</h2>
        <div className={workshopFieldsClassName}>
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
        </div>
      </section>

      <section className={workshopSectionClassName}>
        <h2 className={workshopSectionTitleClassName}>{WORKSHOP_SECTION_DESCRIPTION}</h2>
        <div className={workshopFieldsClassName}>
        <TextArea
          label={COURSE_TEXT_LABEL}
          value={draft.courseText}
          maxLength={2000}
          onChange={(value) => setDraft((d) => ({ ...d, courseText: value }))}
        />
        <p className="text-right text-xs text-secondary">{draft.courseText.length} / 2000</p>
        </div>
      </section>

      {showFile && (
        <section
          className={workshopSectionClassName}
          aria-busy={uploading || undefined}
          data-testid="workshop-file-upload"
        >
          <h2 className={workshopSectionTitleClassName}>{WORKSHOP_SECTION_FILE}</h2>
          <div className={workshopFieldsClassName}>
          <p className="text-sm text-secondary">{UPLOAD_HINT}</p>
          {existingDocumentName && (
            <p className="text-sm text-primary">Plik: {existingDocumentName}</p>
          )}
          {attachedConfirmationName && (
            <p className="text-sm font-medium text-success-primary" role="status">
              Plik załączony ({attachedConfirmationName})
            </p>
          )}
          {uploading && (
            <p className="text-sm text-secondary" role="status">
              Wgrywanie pliku…
            </p>
          )}
          <label className="sr-only" htmlFor="workshop-confirmation-file">
            Plik potwierdzenia
          </label>
          <input
            id="workshop-confirmation-file"
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            aria-label="Plik potwierdzenia"
            disabled={uploading || pending}
            onChange={(e) =>
              setDraft((d) => ({ ...d, file: e.target.files?.[0] ?? null }))
            }
          />
          <Button
            type="button"
            color="secondary"
            className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
            isDisabled={!draft.file || uploading || pending}
            onClick={onUpload}
          >
            {uploading ? "Wgrywanie…" : "Wgraj plik"}
          </Button>
          </div>
        </section>
      )}
      <div className={TRAINER_HUB_FORM_BAR_CLASS}>
        <div className={TRAINER_HUB_FORM_BAR_INNER_CLASS}>
          <button
            type="button"
            className={cx(
              focusRingClassName,
              TRAINER_HUB_BUTTON_SECONDARY_CLASS,
              "inline-flex items-center justify-center",
            )}
            onClick={onCancel}
          >
            Anuluj
          </button>
          <Button
            type="button"
            className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}
            isDisabled={pending || uploading}
            onClick={onSave}
          >
            Zapisz
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Inclusive first and last calendar day of a report month (`YYYY-MM` or `YYYY-MM-01`). */
export function reportMonthDateRange(reportMonth: string): { start: string; end: string } | null {
  const match = /^(\d{4})-(\d{2})/.exec(reportMonth);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) {
    return null;
  }
  const lastDay = new Date(year, month, 0).getDate();
  const monthText = String(month).padStart(2, "0");
  return {
    start: `${year}-${monthText}-01`,
    end: `${year}-${monthText}-${String(lastDay).padStart(2, "0")}`,
  };
}

export function emptyWorkshopDraft(
  defaultFacility: string,
  reportMonth?: string,
): WorkshopDraftState {
  const range = reportMonth ? reportMonthDateRange(reportMonth) : null;
  return {
    facilityId: defaultFacility,
    model: "own_unpaid",
    deliveryDate: range?.start ?? "",
    deliveryEndDate: range?.end ?? "",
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

export { parseDraftNumbers } from "@/features/report/domain/workshop-draft-numbers";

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