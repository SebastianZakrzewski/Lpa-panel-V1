"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { saveWorkshopDraftAction } from "@/features/report/actions/save-workshop-draft-action";
import { submitMonthlyReportAction } from "@/features/report/actions/submit-monthly-report-action";
import { signedUploadUrlAction } from "@/features/report/actions/signed-upload-url-action";
import { attachWorkshopDocumentAction } from "@/features/report/actions/attach-workshop-document-action";
import {
  CHILDREN_LABEL,
  COMPANY_REMINDER_MESSAGE,
  FILE_TYPE_MESSAGE,
  FILE_UPLOAD_RETRY_MESSAGE,
  HOURS_LABEL,
  REPORT_OFFLINE_MESSAGE,
  REPORT_SAVE_FAILED,
  SUBMITTED_SUCCESS_MESSAGE,
  UPLOAD_HINT,
} from "@/features/report/domain/report-messages";
import type { MonthReportPageData } from "@/features/report/server/load-month-report-page";
import type { WorkshopModelKey } from "@/features/report/domain/workshop-report";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { NativeSelect } from "@/components/base/select/select-native";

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

  if (data.submittedMessage) {
    return (
      <div className="space-y-4" aria-live="polite">
        <p>{SUBMITTED_SUCCESS_MESSAGE}</p>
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
      </div>
    );
  }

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

  async function handleFileUpload() {
    if (!draft.file) {
      return;
    }
    setUploading(true);
    setFormError(null);
    setFieldErrors(null);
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
      replaceExisting: Boolean(data.workshops.find((w) => w.id === saveFirst.workshopId)?.documentName),
    });
    setUploading(false);
    if (!attach.ok) {
      setFormError(attach.formError === FILE_TYPE_MESSAGE ? FILE_TYPE_MESSAGE : FILE_UPLOAD_RETRY_MESSAGE);
      return;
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

  return (
    <div className="space-y-6 pb-28">
      {data.companyReminder && (
        <p className="text-sm text-secondary">{COMPANY_REMINDER_MESSAGE}</p>
      )}
      <div aria-label="Miejsce na chip terminu" className="min-h-6" />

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
        <div aria-label="Lista braków">
          <p className="font-medium">Do złożenia brakuje:</p>
          <ul className="list-disc pl-5 text-sm">{gapList}</ul>
        </div>
      )}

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
              onClick={() => void handleFileUpload()}
            >
              Wybierz plik
            </Button>
          </div>
        )}

        <Button type="button" isDisabled={pending || uploading} onClick={() => void handleSaveDraft()}>
          Zapisz szkic
        </Button>
      </section>

      <ul className="space-y-4" aria-label="Warsztaty w miesiącu">
        {data.workshops.map((w) => (
          <li key={w.id} className="rounded-lg border border-secondary p-3 text-sm">
            <p className="font-medium">{w.facilityName}</p>
            {w.documentName && <p>Plik: {w.documentName}</p>}
            {w.licenceLine && <p>Licencja: {w.licenceLine}</p>}
          </li>
        ))}
      </ul>

      <div className="fixed bottom-0 left-0 right-0 border-t border-secondary bg-primary p-4">
        <Button
          type="button"
          className="w-full"
          isDisabled={!data.submitEnabled || pending || uploading || !clientReportId}
          onClick={() => void handleSubmit()}
        >
          Złóż raport
        </Button>
      </div>
    </div>
  );
}