import { describe, expect, it } from "vitest";

import {
  buildAdminOverdueSummaryAggregate,
  buildAdminOverdueSummaryDedupeKey,
  shouldRunAdminOverdueSummary,
  type TrainerPoolRow,
} from "@/features/notices/domain/admin-overdue-summary";
import {
  buildDedupeKey,
  buildTrainerSendPlan,
  previousObligationMonthStart,
  warsawAdminSummaryGateOpen,
  warsawCivilDayOfMonth,
  warsawMorningSendGateOpen,
} from "@/features/notices/domain/reminder-send-rules";
import { isExcludedAutomatedEmail } from "@/lib/mail/recipient-filter";
import { warsawInstant } from "@/lib/dates/warsaw";

const TRAINER = "11111111-1111-4111-8111-111111111111";

describe("warsawAdminSummaryGateOpen (M8)", () => {
  const deadlineDay = 5;

  it("blocks before 09:00 and opens from 09:00 on deadlineDay + 1", () => {
    const day6Before = warsawInstant(2026, 3, 6, 8, 59);
    const day6At = warsawInstant(2026, 3, 6, 9, 0);
    const day6Afternoon = warsawInstant(2026, 3, 6, 14, 0);
    const deadlineDayInstant = warsawInstant(2026, 3, deadlineDay, 10, 0);
    const day7 = warsawInstant(2026, 3, 7, 10, 0);

    expect(warsawAdminSummaryGateOpen(day6Before)).toBe(false);
    expect(warsawAdminSummaryGateOpen(day6At)).toBe(true);
    expect(warsawAdminSummaryGateOpen(day6Afternoon)).toBe(true);

    expect(shouldRunAdminOverdueSummary(day6Before, deadlineDay, "2026-01-01", new Date("2020-01-01"))).toBe(
      false,
    );
    expect(shouldRunAdminOverdueSummary(day6At, deadlineDay, "2026-01-01", new Date("2020-01-01"))).toBe(
      true,
    );
    expect(
      shouldRunAdminOverdueSummary(deadlineDayInstant, deadlineDay, "2026-01-01", new Date("2020-01-01")),
    ).toBe(false);
    expect(shouldRunAdminOverdueSummary(day7, deadlineDay, "2026-01-01", new Date("2020-01-01"))).toBe(false);
  });

  it("year boundary: Jan 6 at 09:05 Warsaw targets December obligation month", () => {
    const jan6 = warsawInstant(2027, 1, 6, 9, 5);
    expect(previousObligationMonthStart(jan6)).toBe("2026-12-01");
    expect(shouldRunAdminOverdueSummary(jan6, 5, "2026-01-01", new Date("2020-01-01"))).toBe(true);
    expect(buildAdminOverdueSummaryDedupeKey(TRAINER, "2026-12-01")).toBe(
      `admin_overdue_summary:${TRAINER}:2026-12`,
    );
  });
});

describe("buildAdminOverdueSummaryAggregate (M8 pool)", () => {
  const periodMonth = "2026-12-01";
  const technical = new Set(["tech-trainer@cron.test"]);

  const pool: TrainerPoolRow[] = [
    {
      trainerId: "11111111-1111-4111-8111-111111111111",
      email: "trainer-a@cron.test",
      firstName: "A",
      lastName: "One",
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: null,
    },
    {
      trainerId: "22222222-2222-4222-8222-222222222222",
      email: "admin-trainer@cron.test",
      firstName: "Also",
      lastName: "Admin",
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: null,
    },
    {
      trainerId: "33333333-3333-4333-8333-333333333333",
      email: "tech-trainer@cron.test",
      firstName: "Tech",
      lastName: "User",
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: null,
    },
    {
      trainerId: "44444444-4444-4444-8444-444444444444",
      email: "ghost@example.com",
      firstName: "Ex",
      lastName: "Cluded",
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: null,
    },
  ];

  it("counts only non-admin, non-excluded trainers in the eligible pool", () => {
    const adminId = pool[1]!.trainerId;
    const submitted = new Set([pool[0]!.trainerId]);
    const eligiblePool = pool.filter((row) => {
      if (row.trainerId === adminId) {
        return false;
      }
      if (isExcludedAutomatedEmail(row.email, technical)) {
        return false;
      }
      return true;
    });

    const aggregate = buildAdminOverdueSummaryAggregate(periodMonth, eligiblePool, submitted);
    expect(aggregate.totalCount).toBe(1);
    expect(aggregate.submittedCount).toBe(1);
    expect(aggregate.missingTrainers).toEqual([]);
  });
});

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