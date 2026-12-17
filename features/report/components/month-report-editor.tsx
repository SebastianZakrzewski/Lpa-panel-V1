"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { chooseZeroMonthlyReportAction } from "@/features/report/actions/choose-zero-monthly-report-action";
import { deleteWorkshopAction } from "@/features/report/actions/delete-workshop-action";
import { reopenWorkshopsMonthlyReportAction } from "@/features/report/actions/reopen-workshops-monthly-report-action";
import { saveWorkshopDraftAction } from "@/features/report/actions/save-workshop-draft-action";
import { signedUploadUrlAction } from "@/features/report/actions/signed-upload-url-action";
import { attachWorkshopDocumentAction } from "@/features/report/actions/attach-workshop-document-action";
import { KindChip, StageChip, TimingChip } from "@/features/report/components/report-chips";
import { MonthReportSubmitDialog } from "@/features/report/components/month-report-submit-dialog";
import {
  buildSavePayload,
  draftFromWorkshopView,
  emptyWorkshopDraft,
  WorkshopV2Form,
  type WorkshopDraftState,
} from "@/features/report/components/workshop-v2-form";
import {
  buildMonthEditorHref,
  buildMojeWarsztatyHubHref,
  type MonthEditorReturnTo,
} from "@/features/report/domain/moje-warsztaty-routing";
import {
  ADD_WORKSHOP_LABEL,
  COMPANY_REMINDER_MESSAGE,
  EDIT_WORKSHOP_LABEL,
  FILE_TYPE_MESSAGE,
  FILE_UPLOAD_RETRY_MESSAGE,
  LICENCE_UNAVAILABLE_MESSAGE,
  MOJE_WARSZTATY_DEFER_MONTHLY_SUBMIT_NOTICE,
  REPORT_OFFLINE_MESSAGE,
  REPORT_SAVE_FAILED,
  SUBMIT_MONTH_BUTTON_LABEL,
  SUBMITTED_SUCCESS_MESSAGE,
  ZERO_MONTHLY_ACTION_LABEL,
  ZERO_REPORT_CHIP,
  WORKSHOPS_REPORT_CHIP,
} from "@/features/report/domain/report-messages";
import { parseMonthStart } from "@/lib/dates/warsaw";
import { trainerTimingMessage } from "@/features/report/domain/month-timing-messages";
import {
  formatWorkshopDate,
  MODEL_SELECT_LABELS,
} from "@/features/report/domain/workshop-report";
import type { MonthReportPageData } from "@/features/report/server/load-month-report-page";
import { Button } from "@/components/base/buttons/button";
import { TrainerHubListFrame } from "@/features/report/components/trainer-hub-empty-state";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_PAGE_TITLE_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
  TRAINER_HUB_UI_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";

type FacilityOption = { id: string; name: string; incomplete?: boolean };
type FundingOption = { code: string; label: string; requiresDescription: boolean };

type Props = {
  data: MonthReportPageData;
  facilities: FacilityOption[];
  fundingSources: FundingOption[];
  autoOpenNewWorkshop?: boolean;
  preselectedFacilityId?: string;
  returnTo?: MonthEditorReturnTo | null;
  pageTitle: string;
};

export function MonthReportEditor({
  data,
  facilities,
  fundingSources,
  autoOpenNewWorkshop = false,
  preselectedFacilityId,
  returnTo = null,
  pageTitle,
}: Props) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string> | null>(null);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [clientReportId, setClientReportId] = useState(data.reportId);
  const [clientReportVersion, setClientReportVersion] = useState(data.reportVersion);
  const [clientReportKind, setClientReportKind] = useState(data.reportKind);
  const defaultFacility =
    preselectedFacilityId && facilities.some((facility) => facility.id === preselectedFacilityId)
      ? preselectedFacilityId
      : (facilities[0]?.id ?? "");

  const [activeWorkshopId, setActiveWorkshopId] = useState<string | undefined>(undefined);
  const [workshopVersion, setWorkshopVersion] = useState<number | undefined>(undefined);
  const [draft, setDraft] = useState<WorkshopDraftState>(() => emptyWorkshopDraft(defaultFacility));
  const [composerOpen, setComposerOpen] = useState(false);
  const autoOpenStarted = useRef(false);

  useEffect(() => {
    if (!autoOpenNewWorkshop || autoOpenStarted.current || data.submittedMessage) {
      return;
    }
    autoOpenStarted.current = true;
    let cancelled = false;

    (async () => {
      if (data.reportKind === "zero" && data.reportId) {
        const result = await reopenWorkshopsMonthlyReportAction({
          reportId: data.reportId,
          reportMonth: data.month,
        });
        if (cancelled) {
          return;
        }
        if (!result.ok) {
          setFormError(result.formError ?? REPORT_SAVE_FAILED);
          return;
        }
        setClientReportKind("workshops");
        setClientReportVersion(result.reportVersion);
      }
      if (cancelled) {
        return;
      }
      setActiveWorkshopId(undefined);
      setWorkshopVersion(undefined);
      setDraft(emptyWorkshopDraft(defaultFacility));
      setComposerOpen(true);
      setFormError(null);
      setFieldErrors(null);
    })();

    return () => {
      cancelled = true;
    };
  }, [
    autoOpenNewWorkshop,
    data.month,
    data.reportId,
    data.reportKind,
    data.submittedMessage,
    defaultFacility,
    preselectedFacilityId,
  ]);

  const gapList = useMemo(
    () =>
      data.gaps.map((g) => (
        <li key={`${g.workshopLabel}-${g.missing}-${g.kind}`}>
          {g.workshopLabel && g.workshopLabel !== "Raport"
            ? `${g.workshopLabel}: ${g.missing}`
            : g.missing}
        </li>
      )),
    [data.gaps],
  );

  const stageStatus = data.submittedMessage
    ? "submitted"
    : data.reportId
      ? "open"
      : "missing";

  if (data.submittedMessage) {
    const primaryWorkshop = data.workshops[0];
    const rodzajLabel =
      data.reportKind === "zero" ? ZERO_REPORT_CHIP : WORKSHOPS_REPORT_CHIP;
    const warsztatyLabel = data.submittedIsZero
      ? "Brak warsztatów"
      : String(data.workshops.length);
    const licenceLabel =
      primaryWorkshop?.licenceLine ?? LICENCE_UNAVAILABLE_MESSAGE;
    const fileLabel = primaryWorkshop?.documentName ?? "Brak pliku";

    return (
      <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
        <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>{pageTitle}</h1>
        <div className="flex flex-wrap gap-2" aria-live="polite">
          <StageChip status="submitted" />
          {data.reportKind && <KindChip kind={data.reportKind} />}
          <span aria-label="Miejsce na chip terminu">
            <TimingChip timing={data.monthTiming} />
          </span>
          <p className={cx("w-full", TRAINER_HUB_MUTED_TEXT_CLASS)}>{SUBMITTED_SUCCESS_MESSAGE}</p>
        </div>
        <section
          className="rounded-xl bg-tertiary p-4 sm:p-5"
          aria-label="Podsumowanie raportu"
        >
          <dl className={cx("grid gap-3", TRAINER_HUB_UI_TEXT_CLASS)}>
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Rodzaj</dt>
              <dd className="font-medium text-primary">{rodzajLabel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Warsztaty</dt>
              <dd className="font-medium text-primary">{warsztatyLabel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Licencja</dt>
              <dd className="font-medium text-primary">{licenceLabel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Plik</dt>
              <dd className="font-medium text-primary">{fileLabel}</dd>
            </div>
          </dl>
        </section>
        {!data.submittedIsZero && (
          <ul className="overflow-hidden rounded-xl border border-black/10">
            {data.workshops.map((w) => (
              <li key={w.id} className={cx("border-b border-black/10 p-4 last:border-b-0", TRAINER_HUB_UI_TEXT_CLASS)}>
                <p className="font-medium text-primary">{w.stackLabel}</p>
                <p>{w.facilityName}</p>
                <p>Model: {MODEL_SELECT_LABELS[w.model]}</p>
                <p>
                  Termin: {formatWorkshopDate(w.deliveryDate)} –{" "}
                  {formatWorkshopDate(w.deliveryEndDate)}
                </p>
                {w.licenceLine && <p>Licencja: {w.licenceLine}</p>}
                {w.documentName && <p>Plik: {w.documentName}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const isZeroDraft = clientReportKind === "zero";
  const showZeroAction = data.workshops.length === 0 && !isZeroDraft;
  const showAddWorkshopWhenMonthHasWorkshops =
    data.workshops.length >= 1 && !isZeroDraft;
  const showFile = draft.model === "own_unpaid" || draft.model === "own_paid";
  const timingMessage = trainerTimingMessage(data.monthTiming);
  const reportKindForSubmit = clientReportKind === "zero" ? "zero" : "workshops";

  function closeWorkshopComposer() {
    setComposerOpen(false);
    setActiveWorkshopId(undefined);
    setWorkshopVersion(undefined);
    setFormError(null);
    setFieldErrors(null);
  }

  function beginNewWorkshopComposer() {
    setActiveWorkshopId(undefined);
    setWorkshopVersion(undefined);
    setDraft(emptyWorkshopDraft(defaultFacility));
    setComposerOpen(true);
    setFormError(null);
    setFieldErrors(null);
  }

  function beginEditWorkshopComposer(workshop: MonthReportPageData["workshops"][number]) {
    setActiveWorkshopId(workshop.id);
    setWorkshopVersion(workshop.version);
    setDraft(draftFromWorkshopView(workshop, defaultFacility));
    setComposerOpen(true);
    setFormError(null);
    setFieldErrors(null);
  }

  function applySaveResult(
    result: Extract<Awaited<ReturnType<typeof saveWorkshopDraftAction>>, { ok: true }>,
  ) {
    setClientReportId(result.reportId);
    setClientReportVersion(result.reportVersion);
    setActiveWorkshopId(result.workshopId);
    setWorkshopVersion(result.workshopVersion);
  }

  function finishWorkshopDraftFromMonthsEntry(
    workshopId: string,
  ) {
    if (returnTo !== "months") {
      router.refresh();
      return;
    }
    const year = parseMonthStart(data.month).year;
    router.push(
      buildMojeWarsztatyHubHref({
        year,
        workshopId,
      }),
    );
  }

  async function handleSaveDraft() {
    if (!navigator.onLine) {
      setFormError(REPORT_OFFLINE_MESSAGE);
      return;
    }
    setPending(true);
    setFormError(null);
    setFieldErrors(null);
    const result = await saveWorkshopDraftAction(
      buildSavePayload(draft, {
        reportMonth: data.month,
        reportId: clientReportId ?? undefined,
        reportVersion: clientReportVersion ?? undefined,
        workshopId: activeWorkshopId,
        version: workshopVersion,
      }),
    );
    setPending(false);
    if (!result.ok) {
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      setFormError(result.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    applySaveResult(result);
    afterWorkshopSaveNavigation(result);
  }

  function afterWorkshopSaveNavigation(
    result: Extract<Awaited<ReturnType<typeof saveWorkshopDraftAction>>, { ok: true }>,
  ) {
    if (returnTo === "months") {
      finishWorkshopDraftFromMonthsEntry(result.workshopId);
      return;
    }
    if (result.reportMonth !== data.month) {
      router.replace(
        buildMonthEditorHref(result.reportMonth.slice(0, 7), {
          returnTo: returnTo ?? undefined,
          facilityId: preselectedFacilityId,
        }),
      );
      return;
    }
    setComposerOpen(false);
    router.refresh();
  }

  async function handleFileUpload() {
    if (!draft.file) {
      return;
    }
    setUploading(true);
    setFormError(null);
    setFieldErrors(null);
    const saveFirst = await saveWorkshopDraftAction(
      buildSavePayload(draft, {
        reportMonth: data.month,
        reportId: clientReportId ?? undefined,
        reportVersion: clientReportVersion ?? undefined,
        workshopId: activeWorkshopId,
        version: workshopVersion,
      }),
    );
    if (!saveFirst.ok) {
      setUploading(false);
      if (saveFirst.fieldErrors) {
        setFieldErrors(saveFirst.fieldErrors);
      }
      setFormError(saveFirst.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    applySaveResult(saveFirst);

    const signed = await signedUploadUrlAction({ workshopId: saveFirst.workshopId });
    if (!signed.ok) {
      setUploading(false);
      setFormError(FILE_UPLOAD_RETRY_MESSAGE);
      return;
    }

    const uploadRes = await fetch(signed.signedUrl, {
      method: "PUT",
      headers: { "Content-Type": draft.file.type },
      body: draft.file,
    });
    if (!uploadRes.ok) {
      setUploading(false);
      setFormError(FILE_UPLOAD_RETRY_MESSAGE);
      return;
    }

    const attach = await attachWorkshopDocumentAction({
      workshopId: saveFirst.workshopId,
      objectKey: signed.path,
      originalName: draft.file.name,
      mimeType: draft.file.type,
      sizeBytes: draft.file.size,
      replaceExisting: Boolean(
        data.workshops.find((w) => w.id === saveFirst.workshopId)?.documentName,
      ),
    });
    setUploading(false);
    if (!attach.ok) {
      setFormError(
        attach.formError === FILE_TYPE_MESSAGE ? FILE_TYPE_MESSAGE : FILE_UPLOAD_RETRY_MESSAGE,
      );
      return;
    }
    afterWorkshopSaveNavigation(saveFirst);
  }

  async function handleChooseZero() {
    setPending(true);
    setFormError(null);
    const result = await chooseZeroMonthlyReportAction({ reportMonth: data.month });
    setPending(false);
    if (!result.ok) {
      setFormError(result.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    setClientReportId(result.reportId);
    setClientReportVersion(result.reportVersion);
    setClientReportKind("zero");
    setComposerOpen(false);
    router.refresh();
  }

  async function handleAddWorkshop() {
    if (isZeroDraft && clientReportId) {
      setPending(true);
      const result = await reopenWorkshopsMonthlyReportAction({
        reportId: clientReportId,
        reportMonth: data.month,
      });
      setPending(false);
      if (!result.ok) {
        setFormError(result.formError ?? REPORT_SAVE_FAILED);
        return;
      }
      setClientReportKind("workshops");
      setClientReportVersion(result.reportVersion);
    }
    beginNewWorkshopComposer();
  }

  async function handleDeleteWorkshop(id: string) {
    setPending(true);
    setFormError(null);
    const result = await deleteWorkshopAction({ workshopId: id });
    setPending(false);
    if (!result.ok) {
      setFormError(result.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    if (activeWorkshopId === id) {
      setActiveWorkshopId(undefined);
      setWorkshopVersion(undefined);
      setComposerOpen(false);
    }
    router.refresh();
  }

  const deferMonthlySubmit = returnTo === "months";
  const editingWorkshop = data.workshops.find((workshop) => workshop.id === activeWorkshopId);

  if (composerOpen && !isZeroDraft) {
    return (
      <div
        className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}
        data-testid="workshop-composer"
      >
        <header className="space-y-2">
          <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>
            {editingWorkshop ? EDIT_WORKSHOP_LABEL : "Nowy warsztat"}
          </h1>
          <p className="text-sm text-secondary">{pageTitle}</p>
        </header>
        {formError && (
          <p className="text-sm text-error-primary" role="alert">
            {formError}
          </p>
        )}
        {fieldErrors && (
          <ul className="text-sm text-error-primary" role="alert">
            {Object.entries(fieldErrors).map(([key, message]) => (
              <li key={key}>{message}</li>
            ))}
          </ul>
        )}
        <WorkshopV2Form
          draft={draft}
          setDraft={setDraft}
          facilities={facilities}
          fundingSources={fundingSources}
          showFile={showFile}
          uploading={uploading}
          pending={pending}
          onUpload={() => void handleFileUpload()}
          existingDocumentName={editingWorkshop?.documentName}
          onSave={() => void handleSaveDraft()}
          onCancel={closeWorkshopComposer}
        />
      </div>
    );
  }

  return (
    <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>{pageTitle}</h1>
        <div className="flex flex-wrap gap-2">
          {!deferMonthlySubmit && (
            <Button
              type="button"
              className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}
              isDisabled={!data.submitEnabled || pending || uploading || !clientReportId}
              onClick={() => setSubmitDialogOpen(true)}
            >
              {SUBMIT_MONTH_BUTTON_LABEL}
            </Button>
          )}
        </div>
      </header>
      {deferMonthlySubmit && (
        <p className={cx("rounded-xl bg-tertiary px-4 py-3", TRAINER_HUB_UI_TEXT_CLASS)}>
          {MOJE_WARSZTATY_DEFER_MONTHLY_SUBMIT_NOTICE}
        </p>
      )}
      {data.companyReminder && (
        <p className="text-sm text-secondary">{COMPANY_REMINDER_MESSAGE}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <StageChip status={stageStatus} />
        {stageStatus !== "missing" && clientReportKind === "zero" && <KindChip kind="zero" />}
        {stageStatus !== "missing" && clientReportKind === "workshops" && (
          <KindChip kind="workshops" />
        )}
        <span aria-label="Miejsce na chip terminu">
          <TimingChip timing={data.monthTiming} />
        </span>
      </div>

      {timingMessage && (
        <p
          className={cx("rounded-xl bg-[#F8B322]/20 px-4 py-3 text-primary", TRAINER_HUB_UI_TEXT_CLASS)}
          role="status"
          data-testid="trainer-timing-message"
        >
          {timingMessage}
        </p>
      )}

      {data.workshops.length === 0 && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            color="secondary"
            className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
            isDisabled={pending || uploading}
            onClick={() => void handleAddWorkshop()}
            data-testid="add-workshop-empty-month"
          >
            {ADD_WORKSHOP_LABEL}
          </Button>
          {showZeroAction && (
            <Button
              type="button"
              color="secondary"
              className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
              isDisabled={pending || uploading}
              onClick={() => void handleChooseZero()}
            >
              {ZERO_MONTHLY_ACTION_LABEL}
            </Button>
          )}
        </div>
      )}

      {formError && (
        <p className="text-sm text-error-primary" role="alert">
          {formError}
        </p>
      )}

      {fieldErrors && (
        <ul className="text-sm text-error-primary" role="alert">
          {Object.entries(fieldErrors).map(([key, message]) => (
            <li key={key}>{message}</li>
          ))}
        </ul>
      )}

      {data.gaps.length > 0 && (
        <div
          className={cx("rounded-xl bg-tertiary px-4 py-3 text-primary", TRAINER_HUB_UI_TEXT_CLASS)}
          role="alert"
          aria-label="Złożenie jest zablokowane"
        >
          <p className="font-semibold">Złożenie jest zablokowane.</p>
          <ul className="mt-2 list-disc pl-5">{gapList}</ul>
        </div>
      )}

      {data.workshops.length > 0 ? (
      <TrainerHubListFrame>
      <ul aria-label="Warsztaty w miesiącu">
        {data.workshops.map((w) => (
          <li
            key={w.id}
            className={cx(
              "border-b border-black/10 p-4 last:border-b-0",
              TRAINER_HUB_UI_TEXT_CLASS,
              activeWorkshopId === w.id && "bg-tertiary",
            )}
            data-testid={`workshop-row-${w.id}`}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-md font-semibold text-primary">{w.stackLabel}</h2>
                <p className="text-secondary">
                  Termin: {formatWorkshopDate(w.deliveryDate)} – {formatWorkshopDate(w.deliveryEndDate)}
                </p>
                <p>{w.facilityName}</p>
                <p>Model: {MODEL_SELECT_LABELS[w.model]}</p>
                {w.documentName && <p>Plik: {w.documentName}</p>}
                {w.licenceLine && <p>Licencja: {w.licenceLine}</p>}
              </div>
              <div className="flex flex-col gap-2 sm:shrink-0">
                <Button
                  type="button"
                  color="secondary"
                  className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
                  isDisabled={pending || uploading}
                  onClick={() => beginEditWorkshopComposer(w)}
                >
                  {EDIT_WORKSHOP_LABEL}
                </Button>
                <Button
                  type="button"
                  color="secondary"
                  className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
                  isDisabled={pending || uploading}
                  onClick={() => void handleDeleteWorkshop(w.id)}
                >
                  Usuń warsztat
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      </TrainerHubListFrame>
      ) : null}

      {showAddWorkshopWhenMonthHasWorkshops && (
        <Button
          type="button"
          color="secondary"
          className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
          isDisabled={pending || uploading}
          onClick={() => void handleAddWorkshop()}
          data-testid="add-workshop-existing-month"
        >
          {ADD_WORKSHOP_LABEL}
        </Button>
      )}

      {clientReportId && clientReportVersion && (
        <MonthReportSubmitDialog
          isOpen={submitDialogOpen}
          onOpenChange={setSubmitDialogOpen}
          reportId={clientReportId}
          reportVersion={clientReportVersion}
          month={data.month}
          reportKind={reportKindForSubmit}
          onSubmitted={() => router.refresh()}
        />
      )}
    </div>
  );
}