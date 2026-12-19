"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/base/buttons/button";
import { loadAdminReportPreviewAction } from "@/features/admin/actions/load-admin-report-preview-action";
import { AdminSubmittedReportPreview } from "@/features/admin/components/admin-submitted-report-preview";
import {
  ADMIN_CLEAR_FILTER,
  ADMIN_EMPTY_TRAINERS,
  ADMIN_FILTER_MISS,
  ADMIN_OPEN_REPORT_LABEL,
  ADMIN_TRAINERS_SEARCH_PLACEHOLDER,
  formatAdminTrainerFilteredCount,
  formatAdminTrainerTotalCount,
} from "@/features/admin/domain/admin-messages";
import { Input } from "@/components/base/input/input";
import type { MatrixTrainerRowView } from "@/features/admin/server/build-trainer-matrix-row";
import { NativeSelect } from "@/components/base/select/select-native";
import { StageChip, TimingChip } from "@/features/report/components/report-chips";
import {
  TRAINER_HUB_BODY_TEXT_CLASS,
  TRAINER_HUB_CARD_PADDING_CLASS,
  TRAINER_HUB_CARD_SURFACE_CLASS,
  TRAINER_HUB_FILTER_INNER_SELECT_CLASS,
  TRAINER_HUB_FILTER_LABEL_CLASS,
  TRAINER_HUB_FILTER_PILL_CLASS,
  TRAINER_HUB_LIST_FRAME_CLASS,
  TRAINER_HUB_LIST_PRIMARY_CLASS,
  TRAINER_HUB_MAIN_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
  TRAINER_HUB_PAGE_TITLE_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { Table, TableCard } from "@/components/application/table/table";
import { formatPolishMediumDate } from "@/lib/dates/warsaw";
import { cx } from "@/utils/cx";

type Props = {
  selectedMonth: string;
  rows: MatrixTrainerRowView[];
};

type StatusFilter = "all" | "missing" | "open" | "submitted";

const DESKTOP_MIN = 1024;

export function AdminTrainersList({ selectedMonth, rows }: Props) {
  const search = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const statusParam = search.get("status");
  const filter: StatusFilter =
    statusParam === "missing" ||
    statusParam === "open" ||
    statusParam === "submitted"
      ? statusParam
      : "all";

  const [preview, setPreview] = useState<
    | { status: "idle" }
    | { status: "ready"; view: Extract<Awaited<ReturnType<typeof loadAdminReportPreviewAction>>, { ok: true }>["view"] }
  >({ status: "idle" });
  const [isDesktop, setIsDesktop] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const statusFiltered = useMemo(() => {
    return rows.filter((row) => {
      const cell = row.monthCells?.find((c) => c.month === selectedMonth);
      if (!cell) {
        return filter === "all";
      }
      if (filter === "all") {
        return true;
      }
      return cell.stage === filter;
    });
  }, [rows, selectedMonth, filter]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!normalizedQuery) {
      return statusFiltered;
    }
    return statusFiltered.filter((row) => {
      const haystack = [
        row.displayName,
        row.firstName,
        row.lastName,
        row.companyName ?? "",
        row.email ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [statusFiltered, normalizedQuery]);

  const countLabel =
    normalizedQuery || filter !== "all"
      ? formatAdminTrainerFilteredCount(filtered.length, rows.length)
      : formatAdminTrainerTotalCount(rows.length);

  const clearFilter = () => {
    const next = new URLSearchParams(search.toString());
    next.delete("status");
    router.push(`${pathname}?${next.toString()}`);
  };

  if (rows.length === 0) {
    return (
      <div className={TRAINER_HUB_MAIN_CLASS}>
        <p role="status" className={TRAINER_HUB_MUTED_TEXT_CLASS}>
          {ADMIN_EMPTY_TRAINERS}
        </p>
      </div>
    );
  }

  const statusOptions = [
    { value: "all", label: "Wszystkie" },
    { value: "submitted", label: "Złożony" },
    { value: "open", label: "Szkic" },
    { value: "missing", label: "Brak" },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div
        className={cx(
          TRAINER_HUB_MAIN_CLASS,
          "min-w-0 flex flex-1 flex-col",
          TRAINER_HUB_SECTION_GAP_CLASS,
        )}
      >
        <header className="space-y-1">
          <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>Trenerzy</h1>
          <p className={TRAINER_HUB_BODY_TEXT_CLASS}>Status raportów w wybranym miesiącu.</p>
        </header>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Input
            type="search"
            name="trainer-search"
            label="Szukaj trenerów"
            placeholder={ADMIN_TRAINERS_SEARCH_PLACEHOLDER}
            value={searchQuery}
            onChange={setSearchQuery}
            className="min-w-[min(100%,20rem)] flex-1"
          />
          <p role="status" className={cx(TRAINER_HUB_MUTED_TEXT_CLASS, "shrink-0")}>
            {countLabel}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className={TRAINER_HUB_FILTER_PILL_CLASS}>
            <span className={TRAINER_HUB_FILTER_LABEL_CLASS}>Status</span>
            <NativeSelect
              aria-label="Status"
              name="status"
              size="sm"
              className="w-auto"
              selectClassName={cx(
                TRAINER_HUB_FILTER_INNER_SELECT_CLASS,
                "h-8 min-h-8 bg-transparent py-0 shadow-none ring-0",
              )}
              value={filter}
              options={statusOptions}
              onChange={(event) => {
                const next = new URLSearchParams(search.toString());
                const value = event.target.value;
                if (value === "all") {
                  next.delete("status");
                } else {
                  next.set("status", value);
                }
                router.push(`${pathname}?${next.toString()}`);
              }}
            />
          </label>
          {filter !== "all" && (
            <Button type="button" color="link-gray" size="sm" onClick={clearFilter}>
              {ADMIN_CLEAR_FILTER}
            </Button>
          )}
        </div>
        {filtered.length === 0 ? (
          <p role="status" className={TRAINER_HUB_MUTED_TEXT_CLASS}>
            {ADMIN_FILTER_MISS}
          </p>
        ) : (
          <>
            <div className={cx("hidden sm:block", TRAINER_HUB_LIST_FRAME_CLASS)}>
              <TableCard.Root className="ring-0 shadow-none">
                <Table aria-label="Lista trenerów" size="sm" className="text-sm">
                  <Table.Header>
                    <Table.Head id="company" label="Firma" isRowHeader />
                    <Table.Head id="registered" label="Rejestracja" />
                    <Table.Head id="stage" label="Etap" />
                    <Table.Head id="timing" label="Termin" />
                    <Table.Head id="licence" label="Licencja" />
                    <Table.Head id="actions" label="Akcje" />
                  </Table.Header>
                  <Table.Body>
                    {filtered.map((row) => {
                      const cell = row.monthCells?.find((c) => c.month === selectedMonth);
                      const company = row.displayName;
                      return (
                        <Table.Row key={row.trainerId}>
                          <Table.Cell className={TRAINER_HUB_LIST_PRIMARY_CLASS}>{company}</Table.Cell>
                          <Table.Cell className={TRAINER_HUB_MUTED_TEXT_CLASS}>
                            {formatPolishMediumDate(row.createdAt)}
                          </Table.Cell>
                          <Table.Cell>
                            {cell ? (
                              <StageChip
                                status={
                                  cell.stage === "submitted"
                                    ? "submitted"
                                    : cell.stage === "open"
                                      ? "open"
                                      : "missing"
                                }
                              />
                            ) : (
                              "—"
                            )}
                          </Table.Cell>
                          <Table.Cell>
                            {cell?.timing ? <TimingChip timing={cell.timing} /> : "—"}
                          </Table.Cell>
                          <Table.Cell className={TRAINER_HUB_MUTED_TEXT_CLASS}>
                            {cell?.licenceLabel ?? "—"}
                          </Table.Cell>
                          <Table.Cell>
                            {cell?.stage === "submitted" && cell.reportId ? (
                              <Button
                                type="button"
                                color="link-color"
                                size="sm"
                                onClick={async () => {
                                  const result = await loadAdminReportPreviewAction({
                                    reportId: cell.reportId!,
                                  });
                                  if (result.ok) {
                                    setPreview({ status: "ready", view: result.view });
                                  }
                                }}
                              >
                                {ADMIN_OPEN_REPORT_LABEL}
                              </Button>
                            ) : (
                              "—"
                            )}
                          </Table.Cell>
                        </Table.Row>
                      );
                    })}
                  </Table.Body>
                </Table>
              </TableCard.Root>
            </div>
            <ul className="flex flex-col gap-2 sm:hidden">
              {filtered.map((row) => {
                const cell = row.monthCells?.find((c) => c.month === selectedMonth);
                const company = row.displayName;
                return (
                  <li
                    key={row.trainerId}
                    className={cx(
                      TRAINER_HUB_CARD_SURFACE_CLASS,
                      TRAINER_HUB_CARD_PADDING_CLASS,
                      "flex flex-wrap items-center justify-between gap-2",
                    )}
                  >
                    <div>
                      <p className={TRAINER_HUB_LIST_PRIMARY_CLASS}>{company}</p>
                      {cell && (
                        <StageChip
                          status={
                            cell.stage === "submitted"
                              ? "submitted"
                              : cell.stage === "open"
                                ? "open"
                                : "missing"
                          }
                        />
                      )}
                    </div>
                    {cell?.stage === "submitted" && cell.reportId && (
                      <Button
                        type="button"
                        color="link-color"
                        size="sm"
                        onClick={async () => {
                          const result = await loadAdminReportPreviewAction({
                            reportId: cell.reportId!,
                          });
                          if (result.ok) {
                            setPreview({ status: "ready", view: result.view });
                          }
                        }}
                      >
                        {ADMIN_OPEN_REPORT_LABEL}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
      {preview.status === "ready" && (
        <aside
          className={
            isDesktop
              ? "w-[360px] shrink-0 border-l border-secondary"
              : "fixed inset-0 z-40 overflow-auto bg-primary"
          }
        >
          <AdminSubmittedReportPreview
            view={preview.view}
            onClose={() => setPreview({ status: "idle" })}
            trapFocus={!isDesktop}
          />
        </aside>
      )}
    </div>
  );
}