"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { loadAdminReportPreviewAction } from "@/features/admin/actions/load-admin-report-preview-action";
import { AdminSubmittedReportPreview } from "@/features/admin/components/admin-submitted-report-preview";
import {
  ADMIN_DRAFT_CELL_SENTENCE,
  ADMIN_EMPTY_TRAINERS,
  ADMIN_MATRIX_CAPTION,
  ADMIN_MATRIX_SHOW_ALL,
  ADMIN_MATRIX_SHOW_PAGED,
  ADMIN_NEXT_PAGE,
  ADMIN_OPEN_REPORT_LABEL,
  ADMIN_PREV_PAGE,
} from "@/features/admin/domain/admin-messages";
import {
  formatAdminMatrixRangeLabel,
  formatAdminPagerLabel,
  ADMIN_MATRIX_PAGE_SIZE,
} from "@/features/admin/domain/admin-matrix-paging";
import { formatAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import { buildCellAccessibleName } from "@/features/admin/domain/matrix-month-cell";
import type { MatrixTrainerRowView } from "@/features/admin/server/build-trainer-matrix-row";
import { Button } from "@/components/base/buttons/button";
import { Table, TableCard } from "@/components/application/table/table";
import { KindChip, StageChip, TimingChip, timingLabel } from "@/features/report/components/report-chips";
import {
  TRAINER_HUB_BODY_TEXT_CLASS,
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_SURFACE_CLASS,
  TRAINER_HUB_LIST_FRAME_CLASS,
  TRAINER_HUB_LIST_PRIMARY_CLASS,
  TRAINER_HUB_MAIN_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_PAGE_TITLE_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { STAGE_MISSING_CHIP, STAGE_OPEN_CHIP, STAGE_SUBMITTED_CHIP } from "@/features/report/domain/report-messages";
import { formatPolishMediumDate } from "@/lib/dates/warsaw";
import { cx } from "@/utils/cx";

type Props = {
  selectedMonth: string;
  columnMonths: string[];
  trainers: MatrixTrainerRowView[];
  page: number;
  totalCount: number;
  showAll: boolean;
};

const DESKTOP_MIN = 1024;

function subscribeNoop() {
  return () => {};
}

function readMatrixClientReady() {
  return true;
}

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

export function AdminMatrixList({
  selectedMonth,
  columnMonths,
  trainers,
  page,
  totalCount,
  showAll,
}: Props) {
  const [isDesktop, setIsDesktop] = useState(true);
  const clientReady = useSyncExternalStore(subscribeNoop, readMatrixClientReady, () => false);
  const [preview, setPreview] = useState<PreviewState>({ status: "idle" });
  const focusRefs = useRef(new Map<string, HTMLElement>());
  const cardFocusRefs = useRef(new Map<string, HTMLElement>());
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const restoreFocusKeyRef = useRef<string | null>(null);
  const totalPages = Math.max(1, Math.ceil(totalCount / ADMIN_MATRIX_PAGE_SIZE));
  const monthQs = formatAdminMonthSearchParam(selectedMonth);
  const allQs = showAll ? "&all=1" : "";
  const rangeLabel = formatAdminMatrixRangeLabel({
    page,
    pageSize: ADMIN_MATRIX_PAGE_SIZE,
    pageRowCount: trainers.length,
    totalCount,
    showAll,
  });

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

  const showAllToggle = showAll ? (
    <Link href={`/admin/matrix?month=${monthQs}`} className="text-sm font-medium text-brand-secondary">
      {ADMIN_MATRIX_SHOW_PAGED}
    </Link>
  ) : (
    <Link
      href={`/admin/matrix?month=${monthQs}&all=1`}
      className="text-sm font-medium text-brand-secondary"
    >
      {ADMIN_MATRIX_SHOW_ALL}
    </Link>
  );

  const pager = !showAll && totalCount > ADMIN_MATRIX_PAGE_SIZE && (
    <nav
      className={cx(
        "flex flex-wrap items-center gap-3",
        TRAINER_HUB_MUTED_TEXT_CLASS,
      )}
      aria-label="Stronicowanie macierzy"
    >
      <span>{formatAdminPagerLabel(page, totalPages)}</span>
      {page > 1 && (
        <Link href={`/admin/matrix?month=${monthQs}&page=${page - 1}${allQs}`}>
          {ADMIN_PREV_PAGE}
        </Link>
      )}
      {page < totalPages && (
        <Link href={`/admin/matrix?month=${monthQs}&page=${page + 1}${allQs}`}>
          {ADMIN_NEXT_PAGE}
        </Link>
      )}
    </nav>
  );

  if (trainers.length === 0) {
    return (
      <div
        className={cx(TRAINER_HUB_MAIN_CLASS, TRAINER_HUB_SECTION_GAP_CLASS)}
        data-admin-matrix-client-ready={clientReady ? "true" : "false"}
      >
        <header className="space-y-1">
          <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>Macierz raportów</h1>
          <p className={TRAINER_HUB_BODY_TEXT_CLASS}>{ADMIN_MATRIX_CAPTION}</p>
        </header>
        <div className="flex flex-wrap items-center gap-3">
          <p role="status" className={TRAINER_HUB_MUTED_TEXT_CLASS}>
            {rangeLabel}
          </p>
          {totalCount > 0 && showAllToggle}
        </div>
        <p role="status" className={TRAINER_HUB_MUTED_TEXT_CLASS}>
          {ADMIN_EMPTY_TRAINERS}
        </p>
      </div>
    );
  }

  const selectedMonthCell = (row: MatrixTrainerRowView) =>
    row.monthCells?.find((cell) => cell.month === selectedMonth);

  return (
    <div
      className="flex min-h-0 flex-1 flex-col lg:flex-row"
      data-admin-matrix-client-ready={clientReady ? "true" : "false"}
    >
      <div
        className={cx(
          TRAINER_HUB_MAIN_CLASS,
          "min-w-0 flex flex-1 flex-col",
          TRAINER_HUB_SECTION_GAP_CLASS,
        )}
      >
        <header className="space-y-1">
          <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>Macierz raportów</h1>
          <p className={TRAINER_HUB_BODY_TEXT_CLASS}>{ADMIN_MATRIX_CAPTION}</p>
        </header>
        <div className="flex flex-wrap items-center gap-3">
          <p role="status" className={TRAINER_HUB_MUTED_TEXT_CLASS}>
            {rangeLabel}
          </p>
          {showAllToggle}
        </div>
        {pager}
        {!isDesktop && (
          <ul className="flex flex-col gap-3">
            {trainers.map((row) => {
              const cell = selectedMonthCell(row);
              const company =
                row.displayName;
              const focusKey = `${row.trainerId}-${selectedMonth}`;
              return (
                <li
                  key={row.trainerId}
                  className={cx(TRAINER_HUB_CARD_SURFACE_CLASS, TRAINER_HUB_CARD_PADDING_CLASS)}
                  ref={(node) => {
                    if (node) {
                      cardFocusRefs.current.set(focusKey, node);
                    }
                  }}
                  tabIndex={0}
                >
                  <p className={TRAINER_HUB_LIST_PRIMARY_CLASS}>{company}</p>
                  <p className={TRAINER_HUB_MUTED_TEXT_CLASS}>
                    Rejestracja: {formatPolishMediumDate(row.createdAt)}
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
          <div className={TRAINER_HUB_LIST_FRAME_CLASS}>
            <TableCard.Root className="ring-0 shadow-none">
              <Table aria-label={ADMIN_MATRIX_CAPTION} size="sm" className="min-w-max text-sm">
                <Table.Header>
                  <Table.Head id="company" label="Firma" isRowHeader />
                  <Table.Head id="registered" label="Rejestracja" />
                  {columnMonths.map((month) => (
                    <Table.Head key={month} id={month} label={month.slice(0, 7)} />
                  ))}
                </Table.Header>
                <Table.Body>
                  {trainers.map((row) => {
                    const company =
                      row.displayName;
                    return (
                      <Table.Row key={row.trainerId}>
                        <Table.Cell className={cx("align-top", TRAINER_HUB_LIST_PRIMARY_CLASS)}>
                          {company}
                        </Table.Cell>
                        <Table.Cell className={cx("align-top", TRAINER_HUB_MUTED_TEXT_CLASS)}>
                          {formatPolishMediumDate(row.createdAt)}
                        </Table.Cell>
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
                                <Table.Cell key={cell.month} className="align-top">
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
                                </Table.Cell>
                              );
                            })
                          : columnMonths.map((month) => (
                              <Table.Cell key={month} />
                            ))}
                      </Table.Row>
                    );
                  })}
                </Table.Body>
              </Table>
            </TableCard.Root>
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