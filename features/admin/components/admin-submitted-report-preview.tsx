"use client";

import { useEffect, useRef } from "react";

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

  return (
    <div
      ref={rootRef}
      className="flex h-full flex-col gap-4 p-4"
      role="region"
      aria-label="Odczyt raportu"
      {...(trapFocus ? { tabIndex: -1 } : {})}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-md font-semibold text-primary" tabIndex={trapFocus ? -1 : undefined}>
          Odczyt raportu
        </h2>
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