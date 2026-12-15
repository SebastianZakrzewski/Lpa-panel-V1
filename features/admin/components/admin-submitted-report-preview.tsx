"use client";

import { adminSignedDownloadUrlAction } from "@/features/admin/actions/admin-signed-download-url-action";
import type { AdminSubmittedReportView } from "@/features/admin/server/load-admin-submitted-report";
import {
  CHILDREN_LABEL,
  HOURS_LABEL,
  ZERO_REPORT_CHIP,
  WORKSHOPS_REPORT_CHIP,
} from "@/features/report/domain/report-messages";
import { KindChip } from "@/features/report/components/report-chips";
import { Button } from "@/components/base/buttons/button";

type ReadyView = Extract<AdminSubmittedReportView, { ok: true }>;

type Props = {
  view: ReadyView;
  onClose: () => void;
  trapFocus?: boolean;
};

export function AdminSubmittedReportPreview({ view, onClose, trapFocus = false }: Props) {
  return (
    <div
      className="flex h-full flex-col gap-4 p-4"
      role="region"
      aria-label="Odczyt raportu"
      {...(trapFocus ? { tabIndex: -1 } : {})}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-md font-semibold text-primary">Odczyt raportu</h2>
        <Button type="button" onClick={onClose}>
          Zamknij
        </Button>
      </div>
      <p className="text-sm text-secondary">
        {view.companyName?.trim() || "Profil bez nazwy firmy"} —{" "}
        {view.month.slice(0, 7)}
      </p>
      <div>
        <KindChip kind={view.reportKind === "zero" ? "zero" : "workshops"} />
      </div>
      {view.reportKind === "zero" && (
        <p className="text-sm">{ZERO_REPORT_CHIP}</p>
      )}
      <ul className="flex flex-col gap-4">
        {view.workshops.map((workshop) => (
          <li key={workshop.id} className="rounded-lg border border-secondary p-3">
            <p className="font-medium text-primary">{workshop.facilityName}</p>
            <dl className="mt-2 grid gap-1 text-sm">
              <div>
                <dt>{CHILDREN_LABEL}</dt>
                <dd>{workshop.children ?? "—"}</dd>
              </div>
              <div>
                <dt>{HOURS_LABEL}</dt>
                <dd>{workshop.teachingPeriods ?? "—"}</dd>
              </div>
              <div>
                <dt>Data realizacji</dt>
                <dd>{workshop.deliveryDate}</dd>
              </div>
              {workshop.feeLine && (
                <div>
                  <dt>Kwota</dt>
                  <dd>{workshop.feeLine}</dd>
                </div>
              )}
              {workshop.documentName && (
                <div>
                  <dt>Plik</dt>
                  <dd>
                    <button
                      type="button"
                      className="underline"
                      onClick={async () => {
                        const result = await adminSignedDownloadUrlAction({
                          reportId: view.reportId,
                          workshopId: workshop.id,
                        });
                        if (result.ok && result.signedUrl) {
                          window.open(result.signedUrl, "_blank", "noopener,noreferrer");
                        }
                      }}
                    >
                      {workshop.documentName}
                    </button>
                  </dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>
      {!trapFocus && (
        <p className="text-xs text-tertiary">
          Raport: <span>{WORKSHOPS_REPORT_CHIP}</span>
        </p>
      )}
    </div>
  );
}