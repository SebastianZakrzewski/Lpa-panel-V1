"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { chooseZeroMonthlyReportAction } from "@/features/report/actions/choose-zero-monthly-report-action";
import { deleteWorkshopAction } from "@/features/report/actions/delete-workshop-action";
import { reopenWorkshopsMonthlyReportAction } from "@/features/report/actions/reopen-workshops-monthly-report-action";
import { saveWorkshopDraftAction } from "@/features/report/actions/save-workshop-draft-action";
import { submitMonthlyReportAction } from "@/features/report/actions/submit-monthly-report-action";
import { signedUploadUrlAction } from "@/features/report/actions/signed-upload-url-action";
import { attachWorkshopDocumentAction } from "@/features/report/actions/attach-workshop-document-action";
import { KindChip, StageChip, TimingChip } from "@/features/report/components/report-chips";
import {
  ADD_WORKSHOP_LABEL,
  CHILDREN_LABEL,
  COMPANY_REMINDER_MESSAGE,
  FILE_TYPE_MESSAGE,
  FILE_UPLOAD_RETRY_MESSAGE,
  HOURS_LABEL,
  REPORT_OFFLINE_MESSAGE,
  REPORT_SAVE_FAILED,
  SUBMITTED_SUCCESS_MESSAGE,
  UPLOAD_HINT,
  ZERO_MONTHLY_ACTION_LABEL,
} from "@/features/report/domain/report-messages";
import { trainerTimingMessage } from "@/features/report/domain/month-timing-messages";
import type { MonthReportPageData } from "@/features/report/server/load-month-report-page";
import type { WorkshopModelKey } from "@/features/report/domain/workshop-report";
import { WorkshopFileUploadField } from "@/features/report/components/workshop-file-upload-field";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { NativeSelect } from "@/components/base/select/select-native";
import {
  LICENCE_UNAVAILABLE_MESSAGE,
  ZERO_REPORT_CHIP,
  WORKSHOPS_REPORT_CHIP,
} from "@/features/report/domain/report-messages";

type Props = {
  data: MonthReportPageData;
  facilities: Array<{ id: string; name: string }>;
};

export function MonthReportEditor({ data, facilities }: Props) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string> | null>(null);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [clientReportId, setClientReportId] = useState(data.reportId);
  const [clientReportVersion, setClientReportVersion] = useState(data.reportVersion);
  const [clientReportKind, setClientReportKind] = useState(data.reportKind);
  const [showWorkshopComposer, setShowWorkshopComposer] = useState(data.workshops.length > 0);
  const [workshopId, setWorkshopId] = useState<string | undefined>(
    data.workshops[0]?.id,
  );
  const [workshopVersion, setWorkshopVersion] = useState<number | undefined>(
    data.workshops[0]?.version,
  );

  const defaultFacility = facilities[0]?.id ?? "";

  const [draft, setDraft] = useState<{
    facilityId: string;
    model: WorkshopModelKey;
    children: string;
    teachingPeriods: string;
    deliveryDate: string;
    file: File | null;
  }>({
    facilityId: defaultFacility,
    model: "own_unpaid",
    children: "1",
    teachingPeriods: "1",
    deliveryDate: data.month.slice(0, 8) + "15",
    file: null as File | null,
  });

  const gapList = useMemo(
    () =>
      data.gaps.map((g) => (
        <li key={`${g.workshopLabel}-${g.missing}`}>
          {g.workshopLabel}: {g.missing}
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
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" aria-live="polite">
          <StageChip status="submitted" />
          {data.reportKind && <KindChip kind={data.reportKind} />}
          <span aria-label="Miejsce na chip terminu">
            <TimingChip timing={data.monthTiming} />
          </span>
          <p className="w-full">{SUBMITTED_SUCCESS_MESSAGE}</p>
        </div>
        <section
          className="rounded-xl border border-secondary bg-primary p-4"
          aria-label="Podsumowanie raportu"
        >
          <dl className="grid gap-3 text-sm">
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
          <ul className="space-y-6">
            {data.workshops.map((w) => (
              <li key={w.id} className="rounded-lg border border-secondary p-4">
                <p className="font-medium">{w.facilityName}</p>
                <p>Model: {w.model}</p>
                <p>Data: {w.deliveryDate}</p>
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

  function applySaveResult(
    result: Extract<Awaited<ReturnType<typeof saveWorkshopDraftAction>>, { ok: true }>,
  ) {
    setClientReportId(result.reportId);
    setClientReportVersion(result.reportVersion);
    setWorkshopId(result.workshopId);
    setWorkshopVersion(result.workshopVersion);
  }

  async function handleSaveDraft() {
    if (!navigator.onLine) {
      setFormError(REPORT_OFFLINE_MESSAGE);
      return;
    }
    setPending(true);
    setFormError(null);
    setFieldErrors(null);
    const result = await saveWorkshopDraftAction({
      reportMonth: data.month,
      reportId: clientReportId ?? undefined,
      reportVersion: clientReportVersion ?? undefined,
      workshopId,
      version: workshopVersion,
      facilityId: draft.facilityId,
      model: draft.model,
      children: Number(draft.children),
      teachingPeriods: draft.model === "kf" ? Number(draft.teachingPeriods) : null,
      deliveryDate: draft.deliveryDate,
      deliveryEndDate: draft.deliveryDate,
    });
    setPending(false);
    if (!result.ok) {
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      setFormError(result.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    applySaveResult(result);
    router.refresh();
  }

  async function handleFileUpload(uploadFile = draft.file) {
    if (!uploadFile) {
      return;
    }
    setUploading(true);
    setFormError(null);
    setFieldErrors(null);
    try {
      const saveFirst = await saveWorkshopDraftAction({
        reportMonth: data.month,
        reportId: clientReportId ?? undefined,
        reportVersion: clientReportVersion ?? undefined,
        workshopId,
        version: workshopVersion,
        facilityId: draft.facilityId,
        model: draft.model,
        children: Number(draft.children),
        teachingPeriods: draft.model === "kf" ? Number(draft.teachingPeriods) : null,
        deliveryDate: draft.deliveryDate,
        deliveryEndDate: draft.deliveryDate,
      });
      if (!saveFirst.ok) {
        if (saveFirst.fieldErrors) {
          setFieldErrors(saveFirst.fieldErrors);
        }
        setFormError(saveFirst.formError ?? REPORT_SAVE_FAILED);
        return;
      }
      applySaveResult(saveFirst);

      const signed = await signedUploadUrlAction({ workshopId: saveFirst.workshopId });
      if (!signed.ok) {
        setFormError(FILE_UPLOAD_RETRY_MESSAGE);
        return;
      }

      const uploadRes = await fetch(signed.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": uploadFile.type },
        body: uploadFile,
      });
      if (!uploadRes.ok) {
        setFormError(FILE_UPLOAD_RETRY_MESSAGE);
        return;
      }

      const attach = await attachWorkshopDocumentAction({
        workshopId: saveFirst.workshopId,
        objectKey: signed.path,
        originalName: uploadFile.name,
        mimeType: uploadFile.type,
        sizeBytes: uploadFile.size,
        replaceExisting: Boolean(
          data.workshops.find((w) => w.id === saveFirst.workshopId)?.documentName,
        ),
      });
      if (!attach.ok) {
        setFormError(
          attach.formError === FILE_TYPE_MESSAGE ? FILE_TYPE_MESSAGE : FILE_UPLOAD_RETRY_MESSAGE,
        );
        return;
      }
      setDraft((d) => ({ ...d, file: null }));
      router.refresh();
    } finally {
      setUploading(false);
    }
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
    setShowWorkshopComposer(false);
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
    setShowWorkshopComposer(true);
    router.refresh();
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
    if (workshopId === id) {
      setWorkshopId(undefined);
      setWorkshopVersion(undefined);
    }
    router.refresh();
  }

  async function handleSubmit() {
    if (!clientReportId || !clientReportVersion) {
      return;
    }
    setPending(true);
    const result = await submitMonthlyReportAction({
      reportId: clientReportId,
      version: clientReportVersion,
    });
    setPending(false);
    if (!result.ok) {
      setFormError(result.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    router.refresh();
  }

  const showFile = draft.model === "own_unpaid" || draft.model === "own_paid";
  const timingMessage = trainerTimingMessage(data.monthTiming);
  const activeWorkshop = data.workshops.find((w) => w.id === workshopId) ?? data.workshops[0];
  const attachedDocument = activeWorkshop?.documentName ?? null;
  const fileTypeError = formError === FILE_TYPE_MESSAGE;

  return (
    <div className="space-y-6 pb-32">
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
          className="rounded-full bg-warning-50 px-4 py-3 text-sm text-warning-700"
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
            isDisabled={pending || uploading}
            onClick={() => void handleAddWorkshop()}
          >
            {ADD_WORKSHOP_LABEL}
          </Button>
          {showZeroAction && (
            <Button
              type="button"
              color="secondary"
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
          className="rounded-xl bg-error-50 px-4 py-3 text-sm text-error-primary"
          role="alert"
          aria-label="Złożenie jest zablokowane"
        >
          <p className="font-semibold">Złożenie jest zablokowane.</p>
          <ul className="mt-2 list-disc pl-5">{gapList}</ul>
        </div>
      )}

      {showWorkshopComposer && !isZeroDraft && (
      <section className="space-y-3 rounded-lg border border-secondary p-4">
        <h2 className="text-lg font-semibold">Warsztat</h2>
        <NativeSelect
          label="Model"
          value={draft.model}
          options={[
            { label: "Zlecenie KF", value: "kf" },
            { label: "Własna realizacja — nieodpłatnie", value: "own_unpaid" },
            { label: "Własna realizacja — odpłatnie", value: "own_paid" },
          ]}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              model: e.target.value as WorkshopModelKey,
            }))
          }
        />

        <NativeSelect
          label="Placówka"
          value={draft.facilityId}
          options={facilities.map((f) => ({ label: f.name, value: f.id }))}
          onChange={(e) => setDraft((d) => ({ ...d, facilityId: e.target.value }))}
        />

        <Input
          label="Data warsztatu"
          type="date"
          value={draft.deliveryDate}
          onChange={(value) => setDraft((d) => ({ ...d, deliveryDate: value }))}
        />

        {draft.model === "kf" && (
          <Input
            label={HOURS_LABEL}
            type="number"
            value={draft.teachingPeriods}
            onChange={(value) => setDraft((d) => ({ ...d, teachingPeriods: value }))}
          />
        )}

        {(draft.model === "kf" || showFile) && (
          <Input
            label={CHILDREN_LABEL}
            type="number"
            value={draft.children}
            onChange={(value) => setDraft((d) => ({ ...d, children: value }))}
          />
        )}

        {showFile && (
          <div className="space-y-2">
            <p className="text-sm text-secondary">{UPLOAD_HINT}</p>
            <WorkshopFileUploadField
              uploading={uploading}
              disabled={pending}
              attachedName={attachedDocument}
              typeError={fileTypeError}
              onFileChange={(file) => {
                setDraft((d) => ({ ...d, file }));
                void handleFileUpload(file);
              }}
            />
          </div>
        )}
      </section>
      )}

      <ul className="space-y-4" aria-label="Warsztaty w miesiącu">
        {data.workshops.map((w) => (
          <li key={w.id} className="rounded-lg border border-secondary p-3 text-sm">
            <p className="font-medium">{w.facilityName}</p>
            {w.documentName && <p>Plik: {w.documentName}</p>}
            {w.licenceLine && <p>Licencja: {w.licenceLine}</p>}
            <Button
              type="button"
              color="secondary"
              className="mt-2"
              isDisabled={pending || uploading}
              onClick={() => void handleDeleteWorkshop(w.id)}
            >
              Usuń warsztat
            </Button>
          </li>
        ))}
      </ul>

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-secondary bg-primary px-4 py-4 lg:-mx-0">
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          {showWorkshopComposer && !isZeroDraft && (
            <Button
              type="button"
              color="secondary"
              className="sm:min-w-[10rem]"
              isDisabled={pending || uploading}
              onClick={() => void handleSaveDraft()}
            >
              Zapisz szkic
            </Button>
          )}
          <Button
            type="button"
            className="sm:min-w-[10rem]"
            isDisabled={!data.submitEnabled || pending || uploading || !clientReportId}
            onClick={() => void handleSubmit()}
          >
            Złóż raport
          </Button>
        </div>
      </div>
    </div>
  );
}