import { describe, expect, it } from "vitest";

import {
  aggregateSummarySums,
  deliveryDateCellValue,
  escapeWorkbookText,
  frozenGroszToFeeCell,
  trainerIdsInSummaryScope,
} from "@/features/admin/domain/admin-export-workbook";
import { assertSubmittedWorkshopReportContext } from "@/features/admin/domain/admin-export-workbook";

describe("admin export workbook domain (E06-REQ-97..110)", () => {
  it("escapeWorkbookText prefixes all six dangerous starts (E06-REQ-110)", () => {
    expect(escapeWorkbookText("=sum(A1)")).toBe("'=sum(A1)");
    expect(escapeWorkbookText("+123")).toBe("'+123");
    expect(escapeWorkbookText("-1")).toBe("'-1");
    expect(escapeWorkbookText("@cmd")).toBe("'@cmd");
    expect(escapeWorkbookText("\tindented")).toBe("'\tindented");
    expect(escapeWorkbookText("\rcarriage")).toBe("'\rcarriage");
    expect(escapeWorkbookText("normal")).toBe("normal");
  });

  it("deliveryDateCellValue uses UTC midnight (E06-REQ-105, TZ delta 5)", () => {
    const originalTz = process.env.TZ;
    for (const tz of ["UTC", "Europe/Warsaw"]) {
      process.env.TZ = tz;
      const value = deliveryDateCellValue("2026-03-15");
      expect(value.toISOString()).toBe("2026-03-15T00:00:00.000Z");
    }
    process.env.TZ = originalTz;
  });

  it("frozenGroszToFeeCell uses two dp number or unavailable text (E06-REQ-106,108)", () => {
    expect(frozenGroszToFeeCell(12_345, "own_paid")).toBe(123.45);
    expect(frozenGroszToFeeCell(null, "own_paid")).toContain("Kwota niedostępna");
    expect(frozenGroszToFeeCell(100, "kf")).toBe("");
  });

  it("summary aggregates for zero, missing, draft, submitted (E06-REQ-112..117,121)", () => {
    expect(aggregateSummarySums([], "zero")).toEqual({
      kfHours: 0,
      paidChildren: 0,
      unpaidChildren: 0,
      licenceSum: "",
    });
    expect(aggregateSummarySums([], "missing").licenceSum).toBe("");
    expect(aggregateSummarySums([], "draft").kfHours).toBe("");
    const submitted = aggregateSummarySums(
      [
        { model: "kf", children: 2, teachingPeriods: 3, frozenGrosz: null },
        { model: "own_paid", children: 4, teachingPeriods: null, frozenGrosz: 500 },
        { model: "own_unpaid", children: 1, teachingPeriods: null, frozenGrosz: null },
      ],
      "submitted",
    );
    expect(submitted.kfHours).toBe(3);
    expect(submitted.paidChildren).toBe(4);
    expect(submitted.unpaidChildren).toBe(1);
    expect(submitted.licenceSum).toBe(5);
  });

  it("trainerIdsInSummaryScope unions classify window and month reporters (delta 6)", () => {
    const month = "2026-06-01";
    const trainers = [
      { id: "a", firstReportingMonth: "2026-01-01" },
      { id: "b", firstReportingMonth: "2026-06-01" },
      { id: "c", firstReportingMonth: null },
    ];
    const reportsByTrainerId = new Map([
      [
        "b",
        [{ month, submittedAt: new Date("2026-06-20T10:00:00Z") }],
      ],
      [
        "c",
        [{ month, submittedAt: new Date("2026-06-10T10:00:00Z") }],
      ],
    ]);
    const scope = trainerIdsInSummaryScope({
      month,
      trainers,
      reportsByTrainerId,
      reportingStartMonth: "2026-01-01",
      deadlineDay: 5,
      now: new Date("2026-06-20T12:00:00Z"),
    });
    expect(scope).toContain("b");
    expect(scope).toContain("c");
    expect(scope).toContain("a");
  });

  it("assertSubmittedWorkshopReportContext rejects non-submitted rows (INV-7d)", () => {
    expect(() =>
      assertSubmittedWorkshopReportContext(
        {
          status: "open",
          kind: "workshops",
          month: "2026-01-01",
          trainerId: "t1",
        },
        "2026-01-01",
      ),
    ).toThrow(/submitted/);
  });
});