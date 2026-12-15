"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/base/buttons/button";
import { loadAdminReportPreviewAction } from "@/features/admin/actions/load-admin-report-preview-action";
import { AdminSubmittedReportPreview } from "@/features/admin/components/admin-submitted-report-preview";
import {
  ADMIN_BLANK_COMPANY,
  ADMIN_CLEAR_FILTER,
  ADMIN_EMPTY_TRAINERS,
  ADMIN_FILTER_MISS,
  ADMIN_OPEN_REPORT_LABEL,
} from "@/features/admin/domain/admin-messages";
import { formatAdminMonthSearchParam } from "@/features/admin/domain/admin-month-url";
import type { MatrixTrainerRowView } from "@/features/admin/server/build-trainer-matrix-row";
import { StageChip, TimingChip } from "@/features/report/components/report-chips";
import { Table, TableCard } from "@/components/application/table/table";

type Props = {
  selectedMonth: string;
  rows: MatrixTrainerRowView[];
};

type StatusFilter = "all" | "missing" | "open" | "submitted";

const DESKTOP_MIN = 1024;

function formatRegistrationDate(iso: string): string {
  return new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium" }).format(new Date(iso));
}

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

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const filtered = useMemo(() => {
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

  const clearFilter = () => {
    const next = new URLSearchParams(search.toString());
    next.delete("status");
    router.push(`${pathname}?${next.toString()}`);
  };

  if (rows.length === 0) {
    return (
      <p className="px-4 py-8" role="status">
        {ADMIN_EMPTY_TRAINERS}
      </p>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div className="min-w-0 flex-1 px-4 py-8">
        <h1 className="text-display-xs font-semibold text-primary">Trenerzy</h1>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="text-sm">
            Status
            <select
              className="ml-2 rounded-lg border border-secondary px-2 py-1"
              value={filter}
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
            >
              <option value="all">Wszystkie</option>
              <option value="submitted">Złożony</option>
              <option value="open">Szkic</option>
              <option value="missing">Brak</option>
            </select>
          </label>
          {filter !== "all" && (
            <Button type="button" color="link-gray" size="sm" onClick={clearFilter}>
              {ADMIN_CLEAR_FILTER}
            </Button>
          )}
        </div>
        {filtered.length === 0 ? (
          <p className="mt-6" role="status">
            {ADMIN_FILTER_MISS}
          </p>
        ) : (
          <>
            <div className="mt-6 hidden sm:block">
              <TableCard.Root className="ring-1 ring-secondary">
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
                      const company = row.companyName?.trim() || ADMIN_BLANK_COMPANY;
                      return (
                        <Table.Row key={row.trainerId}>
                          <Table.Cell className="font-medium text-primary">{company}</Table.Cell>
                          <Table.Cell>{formatRegistrationDate(row.createdAt)}</Table.Cell>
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
                          <Table.Cell>—</Table.Cell>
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
            <ul className="mt-6 flex flex-col gap-2 sm:hidden">
              {filtered.map((row) => {
                const cell = row.monthCells?.find((c) => c.month === selectedMonth);
                const company = row.companyName?.trim() || ADMIN_BLANK_COMPANY;
                return (
                  <li
                    key={row.trainerId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-secondary px-3 py-2"
                  >
                    <div>
                      <p className="font-medium text-primary">{company}</p>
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