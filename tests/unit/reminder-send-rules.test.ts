import { describe, expect, it } from "vitest";

import {
  buildTrainerSendPlan,
  previousObligationMonthStart,
  warsawCivilDayOfMonth,
  warsawMorningSendGateOpen,
} from "@/features/notices/domain/reminder-send-rules";
import { warsawInstant } from "@/lib/dates/warsaw";

const TRAINER = "11111111-1111-4111-8111-111111111111";

describe("warsawMorningSendGateOpen (E05-REQ-04, E05-REQ-05)", () => {
  it("blocks before 08:00 and allows at 08:00 on DST change days", () => {
    const before = warsawInstant(2026, 3, 29, 7, 59);
    const at = warsawInstant(2026, 3, 29, 8, 0);
    expect(warsawMorningSendGateOpen(before)).toBe(false);
    expect(warsawMorningSendGateOpen(at)).toBe(true);

    const beforeFall = warsawInstant(2026, 10, 25, 7, 59);
    const atFall = warsawInstant(2026, 10, 25, 8, 0);
    expect(warsawMorningSendGateOpen(beforeFall)).toBe(false);
    expect(warsawMorningSendGateOpen(atFall)).toBe(true);
  });
});

describe("buildTrainerSendPlan (E05-REQ-11..18)", () => {
  const baseInput = {
    firstReportingMonth: "2026-01-01",
    finalReportingMonth: null,
    reportingStartMonth: "2026-01-01",
    deadlineDay: 5,
    reports: [] as const,
  };

  it("sends MSG-01 on day 1 for an on-time obligation month (E05-REQ-11)", () => {
    const now = warsawInstant(2026, 3, 1, 8, 0);
    expect(previousObligationMonthStart(now)).toBe("2026-02-01");
    const plan = buildTrainerSendPlan(
      TRAINER,
      {
        ...baseInput,
        firstReportingMonth: "2026-02-01",
        now,
        reports: [],
      },
      new Set(),
    );
    expect(plan).toEqual([
      {
        trainerId: TRAINER,
        kind: "month_reminder",
        periodMonth: "2026-02-01",
      },
    ]);
  });

  it("does not send when timing is backlog (E05-REQ-13, E05-REQ-16)", () => {
    const now = warsawInstant(2026, 3, 1, 8, 0);
    expect(previousObligationMonthStart(now)).toBe("2026-02-01");
    const plan = buildTrainerSendPlan(
      TRAINER,
      {
        ...baseInput,
        firstReportingMonth: "2026-04-01",
        now,
        reports: [],
      },
      new Set(),
    );
    expect(plan).toEqual([]);
  });

  it("does not send when there is no obligation month (E05-REQ-12)", () => {
    const now = warsawInstant(2027, 3, 1, 8, 0);
    expect(previousObligationMonthStart(now)).toBe("2027-02-01");
    const plan = buildTrainerSendPlan(
      TRAINER,
      {
        ...baseInput,
        firstReportingMonth: "2027-06-01",
        now,
        reports: [],
      },
      new Set(),
    );
    expect(plan).toEqual([]);
  });

  it("still plans MSG-01 when the previous month is submitted", () => {
    const now = warsawInstant(2026, 11, 1, 8, 0);
    const plan = buildTrainerSendPlan(
      TRAINER,
      {
        ...baseInput,
        now,
        reports: [{ month: "2026-10-01", submittedAt: new Date("2026-10-20T10:00:00Z") }],
      },
      new Set(),
    );
    expect(plan.some((row) => row.kind === "month_reminder")).toBe(true);
  });

  it("skips MSG-02 before the month is late", () => {
    const now = warsawInstant(2026, 3, 5, 8, 0);
    const plan = buildTrainerSendPlan(TRAINER, { ...baseInput, now, reports: [] }, new Set());
    expect(plan.some((row) => row.kind === "late_notice")).toBe(false);
  });

  it("opens MSG-02 on day 6 for a late month and retries pending claims only", () => {
    const now = warsawInstant(2026, 3, 6, 8, 0);
    const plan = buildTrainerSendPlan(
      TRAINER,
      { ...baseInput, now, reports: [] },
      new Set(),
    );
    expect(plan).toContainEqual({
      trainerId: TRAINER,
      kind: "late_notice",
      periodMonth: "2026-02-01",
    });

    const nowDay7 = warsawInstant(2026, 3, 7, 8, 0);
    expect(
      buildTrainerSendPlan(TRAINER, { ...baseInput, now: nowDay7, reports: [] }, new Set()),
    ).toEqual([]);

    const pending = new Set([`${TRAINER}:late_notice:2026-02-01`]);
    const retry = buildTrainerSendPlan(
      TRAINER,
      { ...baseInput, now: nowDay7, reports: [] },
      pending,
    );
    expect(retry).toContainEqual({
      trainerId: TRAINER,
      kind: "late_notice",
      periodMonth: "2026-02-01",
    });
  });
});