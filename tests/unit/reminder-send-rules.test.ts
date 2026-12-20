import { describe, expect, it } from "vitest";

import {
  buildDedupeKey,
  buildTrainerSendPlan,
  previousObligationMonthStart,
  warsawCivilDayOfMonth,
  warsawMorningSendGateOpen,
} from "@/features/notices/domain/reminder-send-rules";
import { warsawInstant } from "@/lib/dates/warsaw";

const TRAINER = "11111111-1111-4111-8111-111111111111";

describe("warsawMorningSendGateOpen", () => {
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

describe("buildTrainerSendPlan (M4–M6)", () => {
  const baseInput = {
    firstReportingMonth: "2026-01-01",
    finalReportingMonth: null,
    reportingStartMonth: "2026-01-01",
    deadlineDay: 5,
    reports: [] as const,
  };

  it("M4 on day 1 for an on-time obligation month", () => {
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
    expect(buildDedupeKey("month_reminder", TRAINER, "2026-02-01")).toBe(
      `month_reminder:${TRAINER}:2026-02`,
    );
  });

  it("does not send M4 when timing is backlog", () => {
    const now = warsawInstant(2026, 3, 1, 8, 0);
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

  it("skips all kinds when the obligation month is already submitted", () => {
    const now = warsawInstant(2026, 3, 1, 8, 0);
    const plan = buildTrainerSendPlan(
      TRAINER,
      {
        ...baseInput,
        now,
        reports: [{ month: "2026-02-01", submittedAt: new Date("2026-02-20T10:00:00Z") }],
      },
      new Set(),
    );
    expect(plan).toEqual([]);
  });

  it("M5 on deadline day from 08:00 through the rest of the day", () => {
    const morning = warsawInstant(2026, 3, 5, 9, 0);
    expect(warsawCivilDayOfMonth(morning)).toBe(5);
    const morningPlan = buildTrainerSendPlan(
      TRAINER,
      { ...baseInput, now: morning, reports: [] },
      new Set(),
    );
    expect(morningPlan).toContainEqual({
      trainerId: TRAINER,
      kind: "deadline_day",
      periodMonth: "2026-02-01",
    });

    const noon = warsawInstant(2026, 3, 5, 12, 0);
    expect(
      buildTrainerSendPlan(TRAINER, { ...baseInput, now: noon, reports: [] }, new Set()),
    ).toContainEqual({
      trainerId: TRAINER,
      kind: "deadline_day",
      periodMonth: "2026-02-01",
    });

    const afternoon = warsawInstant(2026, 3, 5, 14, 30);
    expect(
      buildTrainerSendPlan(TRAINER, { ...baseInput, now: afternoon, reports: [] }, new Set()),
    ).toContainEqual({
      trainerId: TRAINER,
      kind: "deadline_day",
      periodMonth: "2026-02-01",
    });

    const beforeGate = warsawInstant(2026, 3, 5, 7, 30);
    expect(
      buildTrainerSendPlan(TRAINER, { ...baseInput, now: beforeGate, reports: [] }, new Set()),
    ).toEqual([]);
  });

  it("M5 retries on deadline day from 08:00 through the rest of the day", () => {
    const key = buildDedupeKey("deadline_day", TRAINER, "2026-02-01");
    const afternoon = warsawInstant(2026, 3, 5, 14, 30);
    expect(
      buildTrainerSendPlan(TRAINER, { ...baseInput, now: afternoon, reports: [] }, new Set([key])),
    ).toContainEqual({
      trainerId: TRAINER,
      kind: "deadline_day",
      periodMonth: "2026-02-01",
    });

    const beforeGate = warsawInstant(2026, 3, 5, 7, 59);
    expect(
      buildTrainerSendPlan(TRAINER, { ...baseInput, now: beforeGate, reports: [] }, new Set([key])),
    ).toEqual([]);
  });

  it("year boundary: January civil days target December obligation month", () => {
    const yearBoundaryInput = {
      ...baseInput,
      firstReportingMonth: "2026-12-01",
      reportingStartMonth: "2026-12-01",
    };

    const jan1 = warsawInstant(2027, 1, 1, 8, 0);
    expect(previousObligationMonthStart(jan1)).toBe("2026-12-01");
    expect(
      buildTrainerSendPlan(TRAINER, { ...yearBoundaryInput, now: jan1, reports: [] }, new Set()),
    ).toContainEqual({
      trainerId: TRAINER,
      kind: "month_reminder",
      periodMonth: "2026-12-01",
    });

    const jan5 = warsawInstant(2027, 1, 5, 14, 30);
    expect(previousObligationMonthStart(jan5)).toBe("2026-12-01");
    expect(
      buildTrainerSendPlan(TRAINER, { ...yearBoundaryInput, now: jan5, reports: [] }, new Set()),
    ).toContainEqual({
      trainerId: TRAINER,
      kind: "deadline_day",
      periodMonth: "2026-12-01",
    });

    const jan6 = warsawInstant(2027, 1, 6, 8, 0);
    expect(previousObligationMonthStart(jan6)).toBe("2026-12-01");
    expect(
      buildTrainerSendPlan(TRAINER, { ...yearBoundaryInput, now: jan6, reports: [] }, new Set()),
    ).toContainEqual({
      trainerId: TRAINER,
      kind: "late_notice",
      periodMonth: "2026-12-01",
    });
  });

  it("M6 on day after deadline and same-day retry only", () => {
    const now = warsawInstant(2026, 3, 6, 8, 0);
    const plan = buildTrainerSendPlan(TRAINER, { ...baseInput, now, reports: [] }, new Set());
    expect(plan).toContainEqual({
      trainerId: TRAINER,
      kind: "late_notice",
      periodMonth: "2026-02-01",
    });

    const day7 = warsawInstant(2026, 3, 7, 8, 0);
    expect(buildTrainerSendPlan(TRAINER, { ...baseInput, now: day7, reports: [] }, new Set())).toEqual(
      [],
    );

    const key = buildDedupeKey("late_notice", TRAINER, "2026-02-01");
    const retryDay6 = warsawInstant(2026, 3, 6, 10, 0);
    expect(
      buildTrainerSendPlan(TRAINER, { ...baseInput, now: retryDay6, reports: [] }, new Set([key])),
    ).toContainEqual({
      trainerId: TRAINER,
      kind: "late_notice",
      periodMonth: "2026-02-01",
    });
  });

  it("M4 same-day retry on day 1 only", () => {
    const key = buildDedupeKey("month_reminder", TRAINER, "2026-02-01");
    const day2 = warsawInstant(2026, 3, 2, 8, 0);
    expect(
      buildTrainerSendPlan(TRAINER, { ...baseInput, now: day2, reports: [] }, new Set([key])),
    ).toEqual([]);
  });
});