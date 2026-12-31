import { describe, expect, it } from "vitest";

import {
  listBacklog2026DigestMissingMonths,
  listBacklog2026DigestObligationMonths,
} from "@/features/notices/domain/backlog-2026-digest-months";

const submitted = (month: string) => ({ month, submittedAt: new Date("2026-06-01T10:00:00Z") });
const draft = (month: string) => ({ month, submittedAt: null });

describe("listBacklog2026DigestMissingMonths", () => {
  it("includes backlog months before first_reporting_month for 2026 registrants", () => {
    const missing = listBacklog2026DigestMissingMonths({
      firstReportingMonth: "2026-04-01",
      finalReportingMonth: null,
      reportingStartMonth: "2026-01-01",
      reports: [],
    });
    expect(missing).toEqual([
      "2026-01-01",
      "2026-02-01",
      "2026-03-01",
      "2026-04-01",
      "2026-05-01",
      "2026-06-01",
      "2026-07-01",
      "2026-08-01",
      "2026-09-01",
      "2026-10-01",
      "2026-11-01",
      "2026-12-01",
    ]);
  });

  it("respects reporting_start_month floor", () => {
    const missing = listBacklog2026DigestMissingMonths({
      firstReportingMonth: "2026-06-01",
      finalReportingMonth: null,
      reportingStartMonth: "2026-03-01",
      reports: [],
    });
    expect(missing[0]).toBe("2026-03-01");
    expect(missing).not.toContain("2026-01-01");
    expect(missing).not.toContain("2026-02-01");
  });

  it("caps at final_reporting_month", () => {
    const missing = listBacklog2026DigestMissingMonths({
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: "2026-05-01",
      reportingStartMonth: "2026-01-01",
      reports: [],
    });
    expect(missing.at(-1)).toBe("2026-05-01");
    expect(missing).not.toContain("2026-06-01");
  });

  it("drops submitted months but keeps drafts", () => {
    const missing = listBacklog2026DigestMissingMonths({
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: null,
      reportingStartMonth: "2026-01-01",
      reports: [submitted("2026-02-01"), draft("2026-03-01")],
    });
    expect(missing).not.toContain("2026-02-01");
    expect(missing).toContain("2026-03-01");
  });

  it("returns empty when first reporting is beyond 2026 window", () => {
    const missing = listBacklog2026DigestMissingMonths({
      firstReportingMonth: "2027-01-01",
      finalReportingMonth: null,
      reportingStartMonth: "2026-01-01",
      reports: [],
    });
    expect(missing).toEqual([]);
  });

  it("obligation months match missing when nothing submitted", () => {
    const input = {
      firstReportingMonth: "2026-04-01",
      finalReportingMonth: null,
      reportingStartMonth: "2026-01-01",
    };
    const obligation = listBacklog2026DigestObligationMonths(input);
    const missing = listBacklog2026DigestMissingMonths({ ...input, reports: [] });
    expect(obligation).toEqual(missing);
    expect(obligation.length).toBeGreaterThan(0);
  });

  it("obligation is empty for 2027 registrants", () => {
    expect(
      listBacklog2026DigestObligationMonths({
        firstReportingMonth: "2027-01-01",
        finalReportingMonth: null,
        reportingStartMonth: "2026-01-01",
      }),
    ).toEqual([]);
  });

  it("returns empty when floor is after ceiling", () => {
    const missing = listBacklog2026DigestMissingMonths({
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: "2025-12-01",
      reportingStartMonth: "2026-06-01",
      reports: [],
    });
    expect(missing).toEqual([]);
  });
});
