"use client";

import { useEffect, useRef } from "react";

import { adminSignedDownloadUrlAction } from "@/features/admin/actions/admin-signed-download-url-action";
import type { AdminSubmittedReportView } from "@/features/admin/server/load-admin-submitted-report";
import {
  CHILDREN_LABEL,
  HOURS_LABEL,
  LICENCE_UNAVAILABLE_MESSAGE,
  ZERO_REPORT_CHIP,
  WORKSHOPS_REPORT_CHIP,
} from "@/features/report/domain/report-messages";
import { formatWorkshopTerminRange } from "@/features/report/domain/workshop-report";
import { PanelBreadcrumb } from "@/features/account/components/panel-breadcrumb";
import { KindChip } from "@/features/report/components/report-chips";
import { Button } from "@/components/base/buttons/button";
import { formatPolishMonthGenitiveYear } from "@/lib/mail/polish-month-copy";

type ReadyView = Extract<AdminSubmittedReportView, { ok: true }>;

type Props = {
  view: ReadyView;
  onClose: () => void;
  trapFocus?: boolean;
};

const PANE_FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function AdminSubmittedReportPreview({ view, onClose, trapFocus = false }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    if (trapFocus) {
      root.focus();
      return;
    }
    const closeButton = root.querySelector<HTMLButtonElement>('button[data-text]');
    (closeButton ?? root.querySelector("button"))?.focus();
  }, [trapFocus]);

  useEffect(() => {
    if (trapFocus) {
      return;
    }
    const root = rootRef.current;
    if (!root) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") {
        return;
      }
      const nodes = [...root.querySelectorAll<HTMLElement>(PANE_FOCUSABLE)].filter(
        (node) => node.offsetParent !== null,
      );
      if (nodes.length === 0) {
        return;
      }
      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    root.addEventListener("keydown", onKeyDown);
    return () => root.removeEventListener("keydown", onKeyDown);
  }, [trapFocus]);

  const primaryWorkshop = view.workshops[0];
  const rodzajLabel = view.reportKind === "zero" ? ZERO_REPORT_CHIP : WORKSHOPS_REPORT_CHIP;
  const warsztatyLabel = view.reportKind === "zero" ? "Brak warsztatów" : String(view.workshops.length);
  const licenceLabel = primaryWorkshop?.feeLine?.trim() || LICENCE_UNAVAILABLE_MESSAGE;
  const fileLabel = primaryWorkshop?.documentName ?? "Brak pliku";
  const monthTitle = formatPolishMonthGenitiveYear(view.month);

  return (
    <div
      ref={rootRef}
      className="flex h-full flex-col gap-4 p-4"
      role="region"
      aria-label="Odczyt raportu"
      {...(trapFocus ? { tabIndex: -1 } : {})}
    >
      <PanelBreadcrumb
        items={[
          { label: "Trenerzy", href: "/admin/trainers" },
          { label: `Raport — ${monthTitle}` },
        ]}
      />
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-md font-semibold text-primary" tabIndex={trapFocus ? -1 : undefined}>
          Raport — {monthTitle}
        </h2>
        <Button type="button" onClick={onClose}>
          Zamknij
        </Button>
      </div>
      <p className="text-sm text-secondary">
        {view.companyName?.trim() || "Profil bez nazwy firmy"}
      </p>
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
                <dt>Termin</dt>
                <dd>
                  {formatWorkshopTerminRange(workshop.deliveryDate, workshop.deliveryEndDate)}
                </dd>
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
                    <Button
                      type="button"
                      color="link-color"
                      size="sm"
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
                    </Button>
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