"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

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
  buildMojeWarsztatyListaWarsztatowHref,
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
  mapModelToOrganizer,
  MODEL_SELECT_LABELS,
} from "@/features/report/domain/workshop-report";
import {
  computeClientMonthReportGaps,
  upsertWorkshopViewFromDraft,
} from "@/features/report/domain/month-report-client-sync";
import type { MonthReportPageData } from "@/features/report/server/load-month-report-page";
import { Button } from "@/components/base/buttons/button";
import {
  TrainerHubEmptyState,
  TrainerHubListFrame,
} from "@/features/report/components/trainer-hub-empty-state";
import { WorkshopDetailDialog } from "@/features/report/components/workshop-detail-dialog";
import { WorkshopList } from "@/features/report/components/workshop-list";
import { mapWorkshopDetail } from "@/features/report/domain/moje-warsztaty-workshop-detail";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_LIST_PRIMARY_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_PAGE_TITLE_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
  TRAINER_HUB_UI_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { Calendar } from "@untitledui/icons";
import { cx } from "@/utils/cx";

type FacilityOption = { id: string; name: string; incomplete?: boolean };
type FundingOption = { code: string; label: string; requiresDescription: boolean };

type Props = {
  data: MonthReportPageData;
  facilities: FacilityOption[];
  fundingSources: FundingOption[];
  autoOpenNewWorkshop?: boolean;
  editWorkshopId?: string;
  preselectedFacilityId?: string;
  returnTo?: MonthEditorReturnTo | null;
  pageTitle: string;
};

function monthReportServerSyncKey(data: MonthReportPageData): string {
  const workshops = data.workshops
    .map((workshop) => `${workshop.id}:${workshop.version}:${workshop.documentName ?? ""}`)
    .join("|");
  const gaps = data.gaps.map((gap) => `${gap.kind}:${gap.missing}`).join("|");
  return [
    data.month,
    data.reportId ?? "",
    data.reportVersion ?? "",
    data.reportKind ?? "",
    data.submitEnabled,
    workshops,
    gaps,
  ].join(":");
}

export function MonthReportEditor(props: Props) {
  const remountKey = [
    props.data.month,
    props.editWorkshopId ?? "",
    props.autoOpenNewWorkshop ? "1" : "0",
    props.data.submittedMessage ? "submitted" : "draft",
  ].join(":");
  return <MonthReportEditorBody key={remountKey} {...props} />;
}

function MonthReportEditorBody({
  data,
  facilities,
  fundingSources,
  autoOpenNewWorkshop = false,
  editWorkshopId,
  preselectedFacilityId,
  returnTo = null,
  pageTitle,
}: Props) {
  const router = useRouter();
  const [isRefreshing, startRefreshTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string> | null>(null);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [clientReportId, setClientReportId] = useState(data.reportId);
  const [clientReportVersion, setClientReportVersion] = useState(data.reportVersion);
  const [clientReportKind, setClientReportKind] = useState(data.reportKind);
  const [clientWorkshops, setClientWorkshops] = useState(data.workshops);
  const [clientGaps, setClientGaps] = useState(data.gaps);
  const [clientSubmitEnabled, setClientSubmitEnabled] = useState(data.submitEnabled);
  const [attachedConfirmationName, setAttachedConfirmationName] = useState<string | null>(null);
  const defaultFacility =
    preselectedFacilityId && facilities.some((facility) => facility.id === preselectedFacilityId)
      ? preselectedFacilityId
      : (facilities[0]?.id ?? "");

  const initialEditWorkshop =
    editWorkshopId && !data.submittedMessage
      ? data.workshops.find((item) => item.id === editWorkshopId)
      : undefined;

  const [activeWorkshopId, setActiveWorkshopId] = useState<string | undefined>(
    () => initialEditWorkshop?.id,
  );
  const [workshopVersion, setWorkshopVersion] = useState<number | undefined>(
    () => initialEditWorkshop?.version,
  );
  const [draft, setDraft] = useState<WorkshopDraftState>(() =>
    initialEditWorkshop
      ? draftFromWorkshopView(initialEditWorkshop, defaultFacility)
      : emptyWorkshopDraft(defaultFacility, data.month),
  );
  const [composerOpen, setComposerOpen] = useState(() => Boolean(initialEditWorkshop));
  const [openWorkshopId, setOpenWorkshopId] = useState<string | null>(null);
  const autoOpenStarted = useRef(false);
  const [appliedServerSyncKey, setAppliedServerSyncKey] = useState(() => monthReportServerSyncKey(data));
  const serverSyncKey = monthReportServerSyncKey(data);

  if (serverSyncKey !== appliedServerSyncKey) {
    setAppliedServerSyncKey(serverSyncKey);
    setClientReportId(data.reportId);
    setClientReportVersion(data.reportVersion);
    if (!uploading) {
      setClientReportKind(data.reportKind);
      setClientWorkshops(data.workshops);
      setClientGaps(data.gaps);
      setClientSubmitEnabled(data.submitEnabled);
    }
    if (activeWorkshopId && !pending) {
      const serverWorkshop = data.workshops.find((workshop) => workshop.id === activeWorkshopId);
      if (serverWorkshop) {
        setWorkshopVersion((current) => Math.max(current ?? 0, serverWorkshop.version));
      }
    }
  }

  const editorStatus: MonthReportPageData["status"] =
    data.status === "missing" && clientWorkshops.length > 0 ? "open" : data.status;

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
      setDraft(emptyWorkshopDraft(defaultFacility, data.month));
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

  const gapGroups = useMemo(() => {
    const groups: { title: string; items: string[] }[] = [];
    for (const gap of clientGaps) {
      const title =
        !gap.workshopLabel || gap.workshopLabel === "Raport" ? "Przed złożeniem" : gap.workshopLabel;
      const existing = groups.find((group) => group.title === title);
      if (existing) {
        existing.items.push(gap.missing);
      } else {
        groups.push({ title, items: [gap.missing] });
      }
    }
    return groups;
  }, [clientGaps]);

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
  const showZeroAction = clientWorkshops.length === 0 && !isZeroDraft;
  const showAddWorkshopWhenMonthHasWorkshops =
    clientWorkshops.length >= 1 && !isZeroDraft;
  const showFile = draft.model === "own_unpaid" || draft.model === "own_paid";
  const timingMessage = trainerTimingMessage(data.monthTiming);
  const reportKindForSubmit = clientReportKind === "zero" ? "zero" : "workshops";

  function closeWorkshopComposer() {
    setComposerOpen(false);
    setActiveWorkshopId(undefined);
    setWorkshopVersion(undefined);
    setAttachedConfirmationName(null);
    setFormError(null);
    setFieldErrors(null);
  }

  function beginNewWorkshopComposer() {
    setActiveWorkshopId(undefined);
    setWorkshopVersion(undefined);
    setDraft(emptyWorkshopDraft(defaultFacility, data.month));
    setAttachedConfirmationName(null);
    setComposerOpen(true);
    setFormError(null);
    setFieldErrors(null);
  }

  function beginEditWorkshopComposer(workshop: MonthReportPageData["workshops"][number]) {
    setActiveWorkshopId(workshop.id);
    setWorkshopVersion(workshop.version);
    setDraft(draftFromWorkshopView(workshop, defaultFacility));
    setAttachedConfirmationName(null);
    setComposerOpen(true);
    setFormError(null);
    setFieldErrors(null);
  }

  function applyClientWorkshopSnapshot(
    workshops: MonthReportPageData["workshops"],
    reportKind: MonthReportPageData["reportKind"] = clientReportKind,
  ) {
    const snapshot = computeClientMonthReportGaps({
      workshops,
      reportKind,
      status: editorStatus,
    });
    setClientWorkshops(workshops);
    setClientGaps(snapshot.gaps);
    setClientSubmitEnabled(snapshot.submitEnabled);
  }

  function syncWorkshopsFromDraft(
    save: Extract<Awaited<ReturnType<typeof saveWorkshopDraftAction>>, { ok: true }>,
    options?: { documentName?: string | null; clearDocument?: boolean },
  ) {
    const workshops = upsertWorkshopViewFromDraft({
      workshops: clientWorkshops,
      draft,
      facilities,
      workshopId: save.workshopId,
      workshopVersion: save.workshopVersion,
      documentName: options?.documentName,
      clearDocument: options?.clearDocument || Boolean(save.kfFileRemovedMessage),
    });
    const nextReportKind = clientReportKind === "zero" ? "workshops" : clientReportKind;
    if (clientReportKind === "zero") {
      setClientReportKind("workshops");
    }
    applyClientWorkshopSnapshot(workshops, nextReportKind);
  }

  function refreshReportSurfaces() {
    startRefreshTransition(() => {
      router.refresh();
    });
  }

  function applySaveResult(
    result: Extract<Awaited<ReturnType<typeof saveWorkshopDraftAction>>, { ok: true }>,
  ) {
    setClientReportId(result.reportId);
    setClientReportVersion(result.reportVersion);
    setActiveWorkshopId(result.workshopId);
    setWorkshopVersion(result.workshopVersion);
  }

  function finishWorkshopDraftFromMonthsEntry() {
    if (returnTo !== "months") {
      refreshReportSurfaces();
      return;
    }
    const year = parseMonthStart(data.month).year;
    router.push(buildMojeWarsztatyListaWarsztatowHref({ year }));
  }

  async function attachFileToWorkshop(
    workshopId: string,
    file: File,
  ): Promise<{ ok: true } | { ok: false; formError: string }> {
    const signed = await signedUploadUrlAction({ workshopId });
    if (!signed.ok) {
      return { ok: false, formError: FILE_UPLOAD_RETRY_MESSAGE };
    }

    const uploadRes = await fetch(signed.signedUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!uploadRes.ok) {
      return { ok: false, formError: FILE_UPLOAD_RETRY_MESSAGE };
    }

    const replaceExisting = Boolean(
      clientWorkshops.find((workshop) => workshop.id === workshopId)?.documentName,
    );
    const attach = await attachWorkshopDocumentAction({
      workshopId,
      objectKey: signed.path,
      originalName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      replaceExisting,
    });
    if (!attach.ok) {
      return {
        ok: false,
        formError:
          attach.formError === FILE_TYPE_MESSAGE ? FILE_TYPE_MESSAGE : FILE_UPLOAD_RETRY_MESSAGE,
      };
    }
    return { ok: true };
  }

  async function handleSaveDraft() {
    if (!navigator.onLine) {
      setFormError(REPORT_OFFLINE_MESSAGE);
      return;
    }
    const willUploadAfterSave = showFile && draft.file !== null;
    setPending(true);
    setFormError(null);
    setFieldErrors(null);
    let result: Awaited<ReturnType<typeof saveWorkshopDraftAction>>;
    try {
      result = await saveWorkshopDraftAction(
        buildSavePayload(draft, {
          reportMonth: data.month,
          reportId: clientReportId ?? undefined,
          reportVersion: clientReportVersion ?? undefined,
          workshopId: activeWorkshopId,
          version: workshopVersion,
        }),
      );
    } finally {
      if (!willUploadAfterSave) {
        setPending(false);
      }
    }
    if (!result.ok) {
      if (willUploadAfterSave) {
        setPending(false);
      }
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      setFormError(result.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    applySaveResult(result);

    if (willUploadAfterSave && draft.file) {
      const file = draft.file;
      setUploading(true);
      const attached = await attachFileToWorkshop(result.workshopId, file);
      setUploading(false);
      setPending(false);
      if (!attached.ok) {
        setFormError(attached.formError);
        syncWorkshopsFromDraft(result);
        return;
      }
      setAttachedConfirmationName(file.name);
      setDraft((current) => ({ ...current, file: null }));
      syncWorkshopsFromDraft(result, { documentName: file.name });
    } else {
      syncWorkshopsFromDraft(result);
    }

    afterWorkshopSaveNavigation(result);
  }

  function afterWorkshopSaveNavigation(
    result: Extract<Awaited<ReturnType<typeof saveWorkshopDraftAction>>, { ok: true }>,
  ) {
    if (returnTo === "months") {
      finishWorkshopDraftFromMonthsEntry();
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
    refreshReportSurfaces();
  }

  async function handleFileUpload(fileOverride?: File) {
    const file = fileOverride ?? draft.file;
    if (!file) {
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

    const attached = await attachFileToWorkshop(saveFirst.workshopId, file);
    setUploading(false);
    if (!attached.ok) {
      setFormError(attached.formError);
      syncWorkshopsFromDraft(saveFirst);
      return;
    }

    setAttachedConfirmationName(file.name);
    setDraft((current) => ({ ...current, file: null }));
    syncWorkshopsFromDraft(saveFirst, { documentName: file.name });
  }

  async function handleChooseZero() {
    setPending(true);
    setFormError(null);
    let result: Awaited<ReturnType<typeof chooseZeroMonthlyReportAction>>;
    try {
      result = await chooseZeroMonthlyReportAction({ reportMonth: data.month });
    } finally {
      setPending(false);
    }
    if (!result.ok) {
      setFormError(result.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    setClientReportId(result.reportId);
    setClientReportVersion(result.reportVersion);
    setClientReportKind("zero");
    setComposerOpen(false);
    refreshReportSurfaces();
  }

  async function handleAddWorkshop() {
    if (isZeroDraft && clientReportId) {
      setPending(true);
      let result: Awaited<ReturnType<typeof reopenWorkshopsMonthlyReportAction>>;
      try {
        result = await reopenWorkshopsMonthlyReportAction({
          reportId: clientReportId,
          reportMonth: data.month,
        });
      } finally {
        setPending(false);
      }
      if (!result.ok) {
        setFormError(result.formError ?? REPORT_SAVE_FAILED);
        return;
      }
      setClientReportKind("workshops");
      setClientReportVersion(result.reportVersion);
    }
    beginNewWorkshopComposer();
  }

  function afterWorkshopDeleteSuccess(id: string) {
    const workshops = clientWorkshops.filter((workshop) => workshop.id !== id);
    applyClientWorkshopSnapshot(workshops);
    if (activeWorkshopId === id) {
      setActiveWorkshopId(undefined);
      setWorkshopVersion(undefined);
      setComposerOpen(false);
    }
    if (returnTo === "months") {
      const year = parseMonthStart(data.month).year;
      router.push(buildMojeWarsztatyListaWarsztatowHref({ year }));
      return;
    }
    refreshReportSurfaces();
  }

  async function handleDeleteWorkshop(id: string) {
    setPending(true);
    setFormError(null);
    let result: Awaited<ReturnType<typeof deleteWorkshopAction>>;
    try {
      result = await deleteWorkshopAction({ workshopId: id });
    } finally {
      setPending(false);
    }
    if (!result.ok) {
      setFormError(result.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    afterWorkshopDeleteSuccess(id);
  }

  const deferMonthlySubmit = returnTo === "months";
  const openWorkshop = clientWorkshops.find((workshop) => workshop.id === openWorkshopId) ?? null;
  const editingWorkshop = clientWorkshops.find((workshop) => workshop.id === activeWorkshopId);

  if (composerOpen && !isZeroDraft) {
    return (
      <div
        className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}
        data-testid="workshop-composer"
      >
        <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>
              {editingWorkshop ? EDIT_WORKSHOP_LABEL : "Nowy warsztat"}
            </h1>
            <p className={TRAINER_HUB_MUTED_TEXT_CLASS}>{pageTitle}</p>
          </div>
          {editingWorkshop ? (
            <Button
              type="button"
              color="secondary"
              className={cx(TRAINER_HUB_BUTTON_SECONDARY_CLASS, "w-full sm:w-auto")}
              isDisabled={pending || uploading}
              onClick={() => void handleDeleteWorkshop(editingWorkshop.id)}
            >
              Usuń warsztat
            </Button>
          ) : null}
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
          onUpload={(file) => void handleFileUpload(file)}
          existingDocumentName={editingWorkshop?.documentName}
          attachedConfirmationName={attachedConfirmationName}
          onSave={() => void handleSaveDraft()}
          onCancel={closeWorkshopComposer}
        />
      </div>
    );
  }

  return (
    <div className={cx("flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>{pageTitle}</h1>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {showAddWorkshopWhenMonthHasWorkshops && (
            <Button
              type="button"
              color="secondary"
              className={cx(TRAINER_HUB_BUTTON_SECONDARY_CLASS, "w-full sm:w-auto")}
              isDisabled={pending || uploading}
              onClick={() => void handleAddWorkshop()}
              data-testid="add-workshop-existing-month"
            >
              {`+ ${ADD_WORKSHOP_LABEL}`}
            </Button>
          )}
          {!deferMonthlySubmit && (
            <Button
              type="button"
              color="primary"
              className={cx(TRAINER_HUB_BUTTON_PRIMARY_CLASS, "w-full sm:w-auto")}
              isDisabled={!clientSubmitEnabled || pending || uploading || !clientReportId}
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

      {clientWorkshops.length === 0 && (
        <TrainerHubListFrame>
          <TrainerHubEmptyState
            icon={Calendar}
            title="Brak warsztatów w tym miesiącu."
            action={
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <Button
                  type="button"
                  color="secondary"
                  className={cx(TRAINER_HUB_BUTTON_SECONDARY_CLASS, "w-full sm:w-auto")}
                  isDisabled={pending || uploading}
                  onClick={() => void handleAddWorkshop()}
                  data-testid="add-workshop-empty-month"
                >
                  {`+ ${ADD_WORKSHOP_LABEL}`}
                </Button>
                {showZeroAction && (
                  <Button
                    type="button"
                    color="secondary"
                    className={cx(TRAINER_HUB_BUTTON_SECONDARY_CLASS, "w-full sm:w-auto")}
                    isDisabled={pending || uploading}
                    onClick={() => void handleChooseZero()}
                  >
                    {ZERO_MONTHLY_ACTION_LABEL}
                  </Button>
                )}
              </div>
            }
          />
        </TrainerHubListFrame>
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

      {clientGaps.length > 0 && (
        <section
          className={cx("rounded-xl bg-tertiary px-4 py-3 text-primary", TRAINER_HUB_UI_TEXT_CLASS)}
          role="alert"
          aria-label="Złożenie jest zablokowane"
          aria-busy={isRefreshing || undefined}
        >
          <h2 className="font-medium">Złożenie jest zablokowane.</h2>
          {isRefreshing && (
            <p className={cx("mt-1", TRAINER_HUB_MUTED_TEXT_CLASS)} role="status">
              Aktualizowanie…
            </p>
          )}
          <p className={cx("mt-1", TRAINER_HUB_MUTED_TEXT_CLASS)}>
            Uzupełnij braki w warsztacie, a potem zaznacz oświadczenie.
          </p>
          <div className="mt-3 flex flex-col gap-3">
            {gapGroups.map((group) => (
              <section key={group.title}>
                <h3 className="font-medium text-primary">{group.title}</h3>
                <ul className={cx("mt-1 list-disc pl-5", TRAINER_HUB_MUTED_TEXT_CLASS)}>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>
      )}

      {clientWorkshops.length > 0 ? (
        <TrainerHubListFrame>
          <WorkshopList
            rows={clientWorkshops}
            gridColumnsClass="sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.1fr)]"
            listAriaLabel="Warsztaty w miesiącu"
            rowTestId={(w) => `workshop-row-${w.id}`}
            columns={[
              {
                header: "Warsztat",
                render: (w) => (
                  <span className={TRAINER_HUB_LIST_PRIMARY_CLASS}>{w.stackLabel}</span>
                ),
              },
              {
                header: "Termin",
                render: (w) => (
                  <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>
                    {formatWorkshopDate(w.deliveryDate)} – {formatWorkshopDate(w.deliveryEndDate)}
                  </span>
                ),
              },
              {
                header: "Placówka",
                render: (w) => (
                  <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>{w.facilityName}</span>
                ),
              },
              {
                header: "Model",
                render: (w) => (
                  <span className={TRAINER_HUB_MUTED_TEXT_CLASS}>
                    {MODEL_SELECT_LABELS[w.model]}
                  </span>
                ),
              },
            ]}
            showDeleteForRow={() => !data.submittedMessage}
            deleteAriaLabel={(w) => `Usuń ${w.stackLabel}`}
            onOpenRow={(w) => {
              setOpenWorkshopId(w.id);
            }}
            onDeleteRow={async (w) => deleteWorkshopAction({ workshopId: w.id })}
            onDeleteSuccess={(w) => {
              afterWorkshopDeleteSuccess(w.id);
            }}
          />
        </TrainerHubListFrame>
      ) : null}

      <WorkshopDetailDialog
        detail={
          openWorkshop
            ? mapWorkshopDetail({
                id: openWorkshop.id,
                reportMonth: data.month,
                facilityName: openWorkshop.facilityName,
                deliveryDate: openWorkshop.deliveryDate,
                deliveryEndDate: openWorkshop.deliveryEndDate,
                organizer: mapModelToOrganizer(openWorkshop.model).organizer,
                ownPricing: mapModelToOrganizer(openWorkshop.model).ownPricing,
                children: openWorkshop.children,
                reportStatus: data.status === "missing" ? undefined : data.status,
                hasConfirmationFile: Boolean(openWorkshop.documentName),
              })
            : null
        }
        onOpenChange={(open) => {
          if (!open) {
            setOpenWorkshopId(null);
          }
        }}
        editReturnTo={returnTo ?? undefined}
        onEdit={
          openWorkshop
            ? () => {
                const workshop = openWorkshop;
                setOpenWorkshopId(null);
                beginEditWorkshopComposer(workshop);
              }
            : undefined
        }
        onDelete={
          openWorkshop
            ? () => {
                const id = openWorkshop.id;
                setOpenWorkshopId(null);
                void handleDeleteWorkshop(id);
              }
            : undefined
        }
      />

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