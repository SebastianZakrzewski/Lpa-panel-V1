import { describe, expect, it, vi, beforeEach } from "vitest";

import { buildAdminSummaryExportStream } from "@/features/admin/server/build-admin-summary-export";
import { buildAdminWorkshopsExportStream } from "@/features/admin/server/build-admin-workshops-export";
import type { SubmittedWorkshopExportRow } from "@/features/admin/repositories/admin-export-read-repository";

const listAdminTrainersOrdered = vi.fn();
const listMonthlyReportsForTrainers = vi.fn();
const listAllSubmittedWorkshopRowsForMonth = vi.fn();
const listMonthlyReportsForExportMonth = vi.fn();
const countSubmittedWorkshopRowsForMonth = vi.fn();
const listSubmittedWorkshopRowsPage = vi.fn();

vi.mock("@/features/admin/repositories/admin-matrix-repository", () => ({
  listAdminTrainersOrdered: (...args: unknown[]) => listAdminTrainersOrdered(...args),
  listMonthlyReportsForTrainers: (...args: unknown[]) => listMonthlyReportsForTrainers(...args),
}));

vi.mock("@/features/admin/repositories/admin-export-read-repository", () => ({
  countSubmittedWorkshopRowsForMonth: (...args: unknown[]) =>
    countSubmittedWorkshopRowsForMonth(...args),
  listSubmittedWorkshopRowsPage: (...args: unknown[]) =>
    listSubmittedWorkshopRowsPage(...args),
  listAllSubmittedWorkshopRowsForMonth: (...args: unknown[]) =>
    listAllSubmittedWorkshopRowsForMonth(...args),
  listMonthlyReportsForExportMonth: (...args: unknown[]) =>
    listMonthlyReportsForExportMonth(...args),
}));

function submittedRow(id: string): SubmittedWorkshopExportRow {
  return {
    id,
    trainer_id: "t1",
    facility_id: "f1",
    organizer: "foundation",
    own_pricing: null,
    children: 1,
    teaching_periods: 1,
    delivery_date: "2026-06-10",
    frozen_amount_grosz: null,
    trainers: {
      company_name: "Firma",
      created_at: "2026-01-01T00:00:00Z",
      monthly_reports: [
        {
          status: "submitted",
          kind: "workshops",
          month: "2026-06-01",
          trainer_id: "t1",
        },
      ],
    },
    facilities: { name: "Placówka" },
  };
}

describe("buildAdminSummaryExportStream", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listAdminTrainersOrdered.mockResolvedValue({
      data: [{ id: "t1", company_name: "Firma", created_at: "2026-01-01", first_reporting_month: "2026-01-01" }],
      error: null,
    });
    listMonthlyReportsForTrainers.mockResolvedValue({ data: [], error: null });
    listMonthlyReportsForExportMonth.mockResolvedValue({ data: [], error: null });
  });

  it("returns page_mismatch when workshop bundle paging does not match count (delta 9)", async () => {
    listAllSubmittedWorkshopRowsForMonth.mockResolvedValue({
      rows: [],
      count: 2,
      error: null,
      mismatch: true,
    });

    const result = await buildAdminSummaryExportStream(
      {} as never,
      "2026-06-01",
      { reportingStartMonth: "2026-01-01", deadlineDay: 5 },
    );
    expect(result).toEqual({ ok: false, reason: "page_mismatch", rowCount: 0 });
  });
});

describe("buildAdminWorkshopsExportStream partial rowCount", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns read-error with rows already written when a later page fails", async () => {
    countSubmittedWorkshopRowsForMonth.mockResolvedValue({ count: 2, error: null });
    listSubmittedWorkshopRowsPage
      .mockResolvedValueOnce({ data: [submittedRow("w1")], error: null })
      .mockResolvedValueOnce({ data: null, error: { message: "page failed" } });

    const result = await buildAdminWorkshopsExportStream({} as never, "2026-06-01", {
      pageSize: 1,
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.reason).toBe("read-error");
    expect(result.rowCount).toBe(1);
  });

  it("returns page_mismatch with partial rowCount when written rows do not match count", async () => {
    countSubmittedWorkshopRowsForMonth.mockResolvedValue({ count: 2, error: null });
    listSubmittedWorkshopRowsPage.mockResolvedValue({
      data: [submittedRow("w1")],
      error: null,
    });

    const result = await buildAdminWorkshopsExportStream({} as never, "2026-06-01", {
      pageSize: 10,
    });
    expect(result).toEqual({ ok: false, reason: "page_mismatch", rowCount: 1 });
  });
});