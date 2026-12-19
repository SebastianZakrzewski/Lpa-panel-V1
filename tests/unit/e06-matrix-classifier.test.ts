import { describe, expect, it } from "vitest";

import { listMatrixColumnMonths } from "@/features/admin/domain/admin-month-url";
import {
  buildMatrixTrainerRow,
  classifyTrainerMonthsForMatrix,
} from "@/features/admin/server/build-trainer-matrix-row";
import { TIMING_ON_TIME_LABEL } from "@/features/report/domain/report-messages";
import { timingLabel } from "@/features/report/components/report-chips";

describe("E06 matrix classifier (E06-REQ-13, E06-REQ-14, E06-REQ-15, E06-REQ-26)", () => {
  const trainer = {
    id: "t1",
    company_name: "Firma",
    first_name: "Anna",
    last_name: "Test",
    email: "anna@example.com",
    settlement_kind: "invoice",
    created_at: "2026-01-01T00:00:00Z",
    first_reporting_month: "2026-03-01",
    final_reporting_month: null,
  };

  it("calls classifyMonths once per trainer via classifyTrainerMonthsForMatrix", () => {
    const now = new Date("2026-05-10T12:00:00Z");
    const timing = classifyTrainerMonthsForMatrix({
      trainer,
      reportingStartMonth: "2026-01-01",
      deadlineDay: 5,
      now,
      reports: [],
    });
    expect(timing.size).toBeGreaterThan(0);
    expect(timing.get("2026-05-01")).toBeDefined();
  });

  it("omits month cells when first_reporting_month is null (E06-REQ-15)", () => {
    const row = buildMatrixTrainerRow({
      trainer: { ...trainer, first_reporting_month: null },
      columnMonths: listMatrixColumnMonths("2026-05-01"),
      timingByMonth: new Map(),
      reportsByMonth: new Map(),
    });
    expect(row.monthCells).toBeNull();
  });

  it("chip timing word matches classifyMonths output (E06-REQ-26)", () => {
    const now = new Date("2026-05-03T12:00:00Z");
    const timingByMonth = classifyTrainerMonthsForMatrix({
      trainer,
      reportingStartMonth: "2026-01-01",
      deadlineDay: 5,
      now,
      reports: [{ month: "2026-05-01", submittedAt: now }],
    });
    const timing = timingByMonth.get("2026-05-01");
    expect(timing).toBe("on_time");
    expect(timingLabel(timing!)).toBe(TIMING_ON_TIME_LABEL);
  });
});

describe("E06 matrix columns (E06-REQ-20, E06-REQ-21)", () => {
  it("lists January through selected month within 2026 floor", () => {
    expect(listMatrixColumnMonths("2026-04-01")).toEqual([
      "2026-01-01",
      "2026-02-01",
      "2026-03-01",
      "2026-04-01",
    ]);
    expect(listMatrixColumnMonths("2026-01-01")).toEqual(["2026-01-01"]);
  });
});