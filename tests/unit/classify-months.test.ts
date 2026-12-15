import { describe, expect, it } from "vitest";

import {
  classifyMonths,
  type ClassifyMonthsInput,
} from "@/features/report/domain/classify-months";
import { warsawInstant } from "@/lib/dates/warsaw";

const START = "2026-01-01";

function base(overrides: Partial<ClassifyMonthsInput> = {}): ClassifyMonthsInput {
  return {
    firstReportingMonth: "2026-04-01",
    finalReportingMonth: null,
    reportingStartMonth: START,
    deadlineDay: 5,
    now: warsawInstant(2026, 6, 15),
    reports: [],
    ...overrides,
  };
}

describe("classifyMonths / obligation window (E04)", () => {
  it("returns no months when first_reporting_month is null (E04-REQ-10)", () => {
    expect(classifyMonths(base({ firstReportingMonth: null }))).toEqual([]);
  });

  it("lists backlog before 2026 registration and ordinary through Warsaw now (E04-REQ-14–20)", () => {
    const result = classifyMonths(base());
    const byMonth = new Map(result.map((row) => [row.month, row.timing]));
    expect(byMonth.get("2026-01-01")).toBe("backlog");
    expect(byMonth.get("2026-03-01")).toBe("backlog");
    expect(byMonth.get("2026-04-01")).not.toBe("backlog");
    expect(result[0]?.month).toBe("2026-06-01");
    expect(result.at(-1)?.month).toBe("2026-01-01");
  });

  it("omits 2026 for 2027 registration and pre-registration 2027 months (E04-REQ-21–22)", () => {
    const result = classifyMonths(
      base({
        firstReportingMonth: "2027-03-01",
        now: warsawInstant(2027, 3, 10),
      }),
    );
    const months = result.map((row) => row.month);
    expect(months.some((m) => m.startsWith("2026-"))).toBe(false);
    expect(months).not.toContain("2027-01-01");
    expect(months).not.toContain("2027-02-01");
    expect(months).toContain("2027-03-01");
  });

  it("ignores final_reporting_month (E04-REQ-23–24)", () => {
    const open = classifyMonths(base({ finalReportingMonth: null }));
    const closed = classifyMonths(base({ finalReportingMonth: "2026-05-01" }));
    expect(closed.map((row) => row.month)).toEqual(open.map((row) => row.month));
  });

  it("never lists a month after current Warsaw month (E04-REQ-17)", () => {
    const result = classifyMonths(
      base({ now: warsawInstant(2026, 4, 20) }),
    );
    expect(result.map((row) => row.month)).toEqual([
      "2026-04-01",
      "2026-03-01",
      "2026-02-01",
      "2026-01-01",
    ]);
  });

  it("floors obligation start at 2026-01-01 (E04-REQ-15)", () => {
    const result = classifyMonths(
      base({
        firstReportingMonth: "2026-02-01",
        now: warsawInstant(2026, 2, 10),
      }),
    );
    expect(result.map((row) => row.month)).toContain("2026-01-01");
  });
});

describe("classifyMonths / civil deadline (E04)", () => {
  it("March DST pair: day 5 on_time, day 6 late for February 2026 (E04-REQ-32–33)", () => {
    const onTime = classifyMonths(
      base({
        firstReportingMonth: "2026-02-01",
        now: warsawInstant(2026, 3, 5, 23, 59, 59),
        reports: [{ month: "2026-02-01", submittedAt: null }],
      }),
    ).find((row) => row.month === "2026-02-01");
    const late = classifyMonths(
      base({
        firstReportingMonth: "2026-02-01",
        now: warsawInstant(2026, 3, 6, 0, 0, 0),
        reports: [{ month: "2026-02-01", submittedAt: null }],
      }),
    ).find((row) => row.month === "2026-02-01");
    expect(onTime?.timing).toBe("on_time");
    expect(late?.timing).toBe("late");
  });

  it("October DST pair: day 5 on_time, day 6 late for September 2026 (E04-REQ-32–33)", () => {
    const onTime = classifyMonths(
      base({
        firstReportingMonth: "2026-09-01",
        now: warsawInstant(2026, 10, 5, 23, 59, 59),
        reports: [{ month: "2026-09-01", submittedAt: null }],
      }),
    ).find((row) => row.month === "2026-09-01");
    const late = classifyMonths(
      base({
        firstReportingMonth: "2026-09-01",
        now: warsawInstant(2026, 10, 6, 0, 0, 0),
        reports: [{ month: "2026-09-01", submittedAt: null }],
      }),
    ).find((row) => row.month === "2026-09-01");
    expect(onTime?.timing).toBe("on_time");
    expect(late?.timing).toBe("late");
  });

  it("uses submitted_at for closed reports even when now is later (E04-REQ-36)", () => {
    const result = classifyMonths(
      base({
        firstReportingMonth: "2026-02-01",
        now: warsawInstant(2026, 3, 6, 12, 0, 0),
        reports: [
          {
            month: "2026-02-01",
            submittedAt: warsawInstant(2026, 3, 5, 18, 0, 0),
          },
        ],
      }),
    );
    expect(result.find((row) => row.month === "2026-02-01")?.timing).toBe("on_time");
  });

  it("backlog wins over late clock (E04-REQ-34–35)", () => {
    const result = classifyMonths(
      base({
        firstReportingMonth: "2026-04-01",
        now: warsawInstant(2026, 6, 6, 0, 0, 0),
        reports: [{ month: "2026-01-01", submittedAt: null }],
      }),
    );
    expect(result.find((row) => row.month === "2026-01-01")?.timing).toBe("backlog");
  });

  it("returns only on_time, late, or backlog (E04-REQ-02)", () => {
    const allowed = new Set(["on_time", "late", "backlog"]);
    for (const row of classifyMonths(base())) {
      expect(allowed.has(row.timing)).toBe(true);
    }
  });
});

describe("classifyMonths / chip labels (E04-REQ-28–31)", () => {
  it("maps timings to Polish chip words without Zwykły", async () => {
    const { timingLabel } = await import("@/features/report/components/report-chips");
    expect(timingLabel("on_time")).toBe("W terminie");
    expect(timingLabel("late")).toBe("Spóźniony");
    expect(timingLabel("backlog")).toBe("Zaległy");
    expect(timingLabel("on_time")).not.toMatch(/Zwykły/i);
  });
});