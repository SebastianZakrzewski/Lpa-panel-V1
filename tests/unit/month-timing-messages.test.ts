import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { classifyMonths } from "@/features/report/domain/classify-months";
import { trainerTimingMessage } from "@/features/report/domain/month-timing-messages";
import { isMonthReportSubmitEnabled } from "@/features/report/domain/month-report-submit";
import {
  TIMING_BACKLOG_LABEL,
  TIMING_BACKLOG_TRAINER_MESSAGE,
  TIMING_LATE_LABEL,
  TIMING_LATE_TRAINER_MESSAGE,
} from "@/features/report/domain/report-messages";
import { buildSubmitGaps } from "@/features/report/domain/workshop-report";
import { timingLabel } from "@/features/report/components/report-chips";
import { warsawInstant } from "@/lib/dates/warsaw";

describe("month timing trainer copy (E04.2)", () => {
  it("class result carries chip words only, no imperative sentence keys (E04-REQ-44–46)", () => {
    const rows = classifyMonths({
      firstReportingMonth: "2026-04-01",
      reportingStartMonth: "2026-01-01",
      deadlineDay: 5,
      now: warsawInstant(2026, 6, 15),
      reports: [],
    });
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(Object.keys(row).sort()).toEqual(["month", "timing"]);
      if (row.timing === "late") {
        expect(timingLabel(row.timing)).toBe(TIMING_LATE_LABEL);
      }
      if (row.timing === "backlog") {
        expect(timingLabel(row.timing)).toBe(TIMING_BACKLOG_LABEL);
      }
      expect(trainerTimingMessage(row.timing)).not.toBe(timingLabel(row.timing));
    }
  });

  it("trainer SCR-07 messages match late and backlog, hidden on on_time (E04-REQ-41–43)", () => {
    expect(trainerTimingMessage("late")).toBe(TIMING_LATE_TRAINER_MESSAGE);
    expect(trainerTimingMessage("backlog")).toBe(TIMING_BACKLOG_TRAINER_MESSAGE);
    expect(trainerTimingMessage("on_time")).toBeNull();
  });
});

describe("month report submit gate (E04.2 INV-8)", () => {
  it("submit stays enabled when lateness is the only gap (E04-REQ-47)", () => {
    expect(isMonthReportSubmitEnabled("open", [])).toBe(true);
  });

  it("file gap still disables submit (E04-REQ-48)", () => {
    const gaps = buildSubmitGaps({
      workshops: [
        {
          id: "w1",
          label: "W",
          model: "own_unpaid",
          hasFile: false,
          facility: {
            name: "N",
            kind: "school",
            city: "C",
            postalCode: "00-001",
            phone: "123",
            email: "a@example.com",
          },
        },
      ],
      hasZeroChoice: false,
      hasAnyWorkshop: true,
    });
    expect(isMonthReportSubmitEnabled("open", gaps)).toBe(false);
  });

  it("incomplete facility still disables submit (E04-REQ-49)", () => {
    const gaps = buildSubmitGaps({
      workshops: [
        {
          id: "w1",
          label: "W",
          model: "kf",
          hasFile: true,
          facility: {
            name: null,
            kind: null,
            city: null,
            postalCode: null,
            phone: null,
            email: null,
          },
        },
      ],
      hasZeroChoice: false,
      hasAnyWorkshop: true,
    });
    expect(isMonthReportSubmitEnabled("open", gaps)).toBe(false);
  });
});

describe("single classifier seam (E04-REQ-38–39)", () => {
  it("exports only classifyMonths as the month classifier", async () => {
    const mod = await import("@/features/report/domain/classify-months");
    const classifiers = Object.keys(mod).filter((key) => key.toLowerCase().includes("classify"));
    expect(classifiers).toEqual(["classifyMonths"]);
  });
});

describe("E04.2 scope boundaries (E04-REQ-58–60)", () => {
  it("does not wire E05 mail tokens or admin matrix chrome in report UI", () => {
    const editor = readFileSync("features/report/components/month-report-editor.tsx", "utf8");
    expect(editor).not.toMatch(/MSG-01|MSG-02/);
    expect(editor).not.toMatch(/admin.*matrix/i);
  });
});