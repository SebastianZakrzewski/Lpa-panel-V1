"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { loadAdminReportPreviewAction } from "@/features/admin/actions/load-admin-report-preview-action";
import { AdminSubmittedReportPreview } from "@/features/admin/components/admin-submitted-report-preview";
import {
  ADMIN_BLANK_COMPANY,
  ADMIN_DRAFT_CELL_SENTENCE,
  ADMIN_EMPTY_TRAINERS,
  ADMIN_MATRIX_CAPTION,
  ADMIN_NEXT_PAGE,
  ADMIN_OPEN_REPORT_LABEL,
  ADMIN_PREV_PAGE,
} from "@/features/admin/domain/admin-messages";
import {
  formatAdminPagerLabel,
  ADMIN_MATRIX_PAGE_SIZE,
} from "@/features/admin/domain/admin-matrix-paging";
import { formatAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import { buildCellAccessibleName } from "@/features/admin/domain/matrix-month-cell";
import type { MatrixTrainerRowView } from "@/features/admin/server/build-trainer-matrix-row";
import { Button } from "@/components/base/buttons/button";
import { KindChip, StageChip, TimingChip, timingLabel } from "@/features/report/components/report-chips";
import { STAGE_MISSING_CHIP, STAGE_OPEN_CHIP, STAGE_SUBMITTED_CHIP } from "@/features/report/domain/report-messages";

type Props = {
  selectedMonth: string;
  columnMonths: string[];
  trainers: MatrixTrainerRowView[];
  page: number;
  totalCount: number;
};

const DESKTOP_MIN = 1024;

type PreviewState =
  | { status: "idle" }
  | { status: "loading"; reportId: string; focusKey: string }
  | { status: "ready"; reportId: string; focusKey: string; view: Extract<Awaited<ReturnType<typeof loadAdminReportPreviewAction>>, { ok: true }>["view"] }
  | { status: "error"; reportId: string; focusKey: string };

function stageLabel(stage: "missing" | "open" | "submitted"): string {
  if (stage === "submitted") {
    return STAGE_SUBMITTED_CHIP;
  }
  if (stage === "open") {
    return STAGE_OPEN_CHIP;
  }
  return STAGE_MISSING_CHIP;
}

function formatRegistrationDate(iso: string): string {
  return new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium" }).format(new Date(iso));
}

export function AdminMatrixList({
  selectedMonth,
  columnMonths,
  trainers,
  page,
  totalCount,
}: Props) {
  const [isDesktop, setIsDesktop] = useState(true);
  const [preview, setPreview] = useState<PreviewState>({ status: "idle" });
  const focusRefs = useRef(new Map<string, HTMLElement>());
  const cardFocusRefs = useRef(new Map<string, HTMLElement>());
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const restoreFocusKeyRef = useRef<string | null>(null);
  const totalPages = Math.max(1, Math.ceil(totalCount / ADMIN_MATRIX_PAGE_SIZE));
  const monthQs = formatAdminMonthSearchParam(selectedMonth);

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`);
    const syncViewport = () => setIsDesktop(mq.matches);
    syncViewport();
    mq.addEventListener("change", syncViewport);
    return () => mq.removeEventListener("change", syncViewport);
  }, []);

  const closePreview = useCallback(() => {
    if (preview.status === "idle") {
      return;
    }
    const focusKey = "focusKey" in preview ? preview.focusKey : null;
    restoreFocusKeyRef.current = focusKey;
    setPreview({ status: "idle" });
  }, [preview]);

  useEffect(() => {
    if (preview.status !== "idle" || !restoreFocusKeyRef.current) {
      return;
    }
    const focusKey = restoreFocusKeyRef.current;
    restoreFocusKeyRef.current = null;
    queueMicrotask(() => {
      triggerRefs.current.get(focusKey)?.focus();
    });
  }, [preview.status]);

  useEffect(() => {
    if (preview.status === "idle") {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePreview();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [preview.status, closePreview]);

  const openReport = useCallback(async (reportId: string, focusKey: string) => {
    setPreview({ status: "loading", reportId, focusKey });
    const result = await loadAdminReportPreviewAction({ reportId });
    if (!result.ok) {
      setPreview({ status: "error", reportId, focusKey });
      return;
    }
    setPreview({ status: "ready", reportId, focusKey, view: result.view });
  }, []);

  if (trainers.length === 0) {
    return (
      <p className="px-4 py-8" role="status">
        {ADMIN_EMPTY_TRAINERS}
      </p>
    );
  }

  const pager = (
    <nav className="flex flex-wrap items-center gap-3 px-4 py-3" aria-label="Stronicowanie macierzy">
      <span>{formatAdminPagerLabel(page, totalPages)}</span>
      {page > 1 && (
        <Link href={`/admin/matrix?month=${monthQs}&page=${page - 1}`}>{ADMIN_PREV_PAGE}</Link>
      )}
      {page < totalPages && (
        <Link href={`/admin/matrix?month=${monthQs}&page=${page + 1}`}>{ADMIN_NEXT_PAGE}</Link>
      )}
    </nav>
  );

  const selectedMonthCell = (row: MatrixTrainerRowView) =>
    row.monthCells?.find((cell) => cell.month === selectedMonth);

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="min-w-0 flex-1">
        {pager}
        {!isDesktop && (
          <ul className="flex flex-col gap-3 px-4 pb-8">
            {trainers.map((row) => {
              const cell = selectedMonthCell(row);
              const company =
                row.companyName?.trim() || ADMIN_BLANK_COMPANY;
              const focusKey = `${row.trainerId}-${selectedMonth}`;
              return (
                <li
                  key={row.trainerId}
                  className="rounded-xl border border-secondary p-4"
                  ref={(node) => {
                    if (node) {
                      cardFocusRefs.current.set(focusKey, node);
                    }
                  }}
                  tabIndex={0}
                >
                  <p className="font-semibold text-primary">{company}</p>
                  <p className="text-xs text-tertiary">
                    Rejestracja: {formatRegistrationDate(row.createdAt)}
                  </p>
                  {cell && (
                    <div className="mt-3 flex flex-col gap-2">
                      <MatrixCellChips cell={cell} />
                      {cell.stage === "open" && (
                        <p className="text-sm">{ADMIN_DRAFT_CELL_SENTENCE}</p>
                      )}
                      {cell.stage === "submitted" && cell.reportId && (
                        <Button
                          type="button"
                          color="link-color"
                          size="sm"
                          className="text-left"
                          ref={(node) => {
                            if (node) {
                              triggerRefs.current.set(focusKey, node);
                            }
                          }}
                          onClick={() => openReport(cell.reportId!, focusKey)}
                        >
                          {ADMIN_OPEN_REPORT_LABEL}
                        </Button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {isDesktop && (
          <div className="overflow-x-auto px-4 pb-4">
            <table className="w-full min-w-max border-collapse text-sm">
              <caption className="sr-only">{ADMIN_MATRIX_CAPTION}</caption>
              <thead>
                <tr>
                  <th scope="col" className="border border-secondary px-2 py-2 text-left">
                    Firma
                  </th>
                  <th scope="col" className="border border-secondary px-2 py-2 text-left">
                    Rejestracja
                  </th>
                  {columnMonths.map((month) => (
                    <th key={month} scope="col" className="border border-secondary px-2 py-2">
                      {month.slice(0, 7)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trainers.map((row) => {
                  const company =
                    row.companyName?.trim() || ADMIN_BLANK_COMPANY;
                  return (
                    <tr key={row.trainerId}>
                      <th scope="row" className="border border-secondary px-2 py-2 text-left font-normal">
                        {company}
                      </th>
                      <td className="border border-secondary px-2 py-2">
                        {formatRegistrationDate(row.createdAt)}
                      </td>
                      {row.monthCells
                        ? row.monthCells.map((cell) => {
                            const focusKey = `${row.trainerId}-${cell.month}`;
                            const aria = buildCellAccessibleName({
                              companyLabel: company,
                              monthLabel: cell.month.slice(0, 7),
                              stageLabel: stageLabel(cell.stage),
                              kindLabel:
                                cell.kind === "zero"
                                  ? "Zerowy"
                                  : cell.kind === "workshops"
                                    ? "Z warsztatami"
                                    : null,
                              timingLabel: cell.timing
                                ? timingLabel(cell.timing)
                                : null,
                            });
                            return (
                              <td
                                key={cell.month}
                                className="border border-secondary px-2 py-2 align-top"
                              >
                                <div
                                  className="flex min-w-[10rem] flex-col gap-1"
                                  tabIndex={0}
                                  ref={(node) => {
                                    if (node) {
                                      focusRefs.current.set(focusKey, node);
                                    }
                                  }}
                                  aria-label={aria}
                                >
                                  <MatrixCellChips cell={cell} />
                                  {cell.stage === "open" && (
                                    <span className="text-xs">{ADMIN_DRAFT_CELL_SENTENCE}</span>
                                  )}
                                  {cell.stage === "submitted" && cell.reportId && (
                                    <Button
                                      type="button"
                                      color="link-color"
                                      size="sm"
                                      className="text-left text-xs"
                                      ref={(node) => {
                                        if (node) {
                                          triggerRefs.current.set(focusKey, node);
                                        }
                                      }}
                                      onClick={() => openReport(cell.reportId!, focusKey)}
                                    >
                                      {ADMIN_OPEN_REPORT_LABEL}
                                    </Button>
                                  )}
                                </div>
                              </td>
                            );
                          })
                        : columnMonths.map((month) => (
                            <td key={month} className="border border-secondary px-2 py-2" />
                          ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {pager}
      </div>
      {preview.status !== "idle" && (
        <aside
          className={
            isDesktop
              ? "w-[360px] shrink-0 border-l border-secondary bg-primary"
              : "fixed inset-0 z-40 overflow-auto bg-primary"
          }
        >
          {preview.status === "loading" && (
            <p className="p-4" role="status">
              Wczytywanie…
            </p>
          )}
          {preview.status === "ready" && (
            <AdminSubmittedReportPreview
              view={preview.view}
              onClose={closePreview}
              trapFocus={!isDesktop}
            />
          )}
          {preview.status === "error" && (
            <div className="flex flex-col gap-2 p-4">
              <p role="alert">Nie udało się wczytać raportu.</p>
              <Button type="button" onClick={closePreview}>
                Zamknij
              </Button>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}

function MatrixCellChips({
  cell,
}: {
  cell: NonNullable<MatrixTrainerRowView["monthCells"]>[number];
}) {
  const status =
    cell.stage === "submitted"
      ? "submitted"
      : cell.stage === "open"
        ? "open"
        : "missing";
  return (
    <div className="flex flex-wrap gap-1">
      <StageChip status={status} />
      {cell.kind && <KindChip kind={cell.kind} />}
      {cell.timing && <TimingChip timing={cell.timing} />}
    </div>
  );
}