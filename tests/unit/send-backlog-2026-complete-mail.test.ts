import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildBacklog2026CompleteDedupeKey,
  maybeSendBacklog2026CompleteMailAfterSubmit,
  maybeSendBacklog2026CompleteMailWithDeps,
  shouldSendBacklog2026CompleteAfterSubmit,
} from "@/app/api/cron/notices/send-backlog-2026-complete-mail";
import { createFakeMailSender } from "@/lib/mail/fake-mail-sender";

const sendClaimedNotification = vi.fn();
const resolveAutomatedTrainerMailRecipient = vi.fn();
const readTrainerReportingWindow = vi.fn();
const readAppConfig = vi.fn();
const listMonthlyReportsForTrainer = vi.fn();
const countReportRevisionsForReport = vi.fn();

vi.mock("@/lib/mail/notify", () => ({
  sendClaimedNotification: (...args: unknown[]) => sendClaimedNotification(...args),
}));

vi.mock("@/lib/mail/automated-trainer-recipient", () => ({
  resolveAutomatedTrainerMailRecipient: (...args: unknown[]) =>
    resolveAutomatedTrainerMailRecipient(...args),
}));

vi.mock("@/app/api/cron/notices/repositories/cron-trainer-reporting-repository", () => ({
  readTrainerReportingWindow: (...args: unknown[]) => readTrainerReportingWindow(...args),
  readAppConfig: (...args: unknown[]) => readAppConfig(...args),
  listMonthlyReportsForTrainer: (...args: unknown[]) => listMonthlyReportsForTrainer(...args),
  countReportRevisionsForReport: (...args: unknown[]) => countReportRevisionsForReport(...args),
}));

const TRAINER_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const REPORT_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

const baseDeps = {
  client: {} as never,
  mailSender: createFakeMailSender(),
  siteUrl: "https://panel.example.com",
  technicalEmails: new Set<string>(),
};

const OBLIGATION_2026_FULL = [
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
];

const completingTrigger = { reportId: REPORT_ID, submittedMonth: "2026-12-01" };

function setupTrainerReporting(firstReportingMonth: string) {
  resolveAutomatedTrainerMailRecipient.mockResolvedValue({
    email: "trainer@cron.test",
    firstName: "Anna",
  });
  readTrainerReportingWindow.mockResolvedValue({
    trainerId: TRAINER_ID,
    firstReportingMonth,
    finalReportingMonth: null,
    firstName: "Anna",
    lastName: null,
  });
  readAppConfig.mockResolvedValue({
    reportingStartMonth: "2026-01-01",
    reportingDeadlineDay: 5,
    launchAt: new Date("2020-01-01T00:00:00Z"),
  });
}

function reportsSubmitted(months: string[]) {
  listMonthlyReportsForTrainer.mockResolvedValue(
    months.map((month) => ({ month, submittedAt: new Date("2026-06-01") })),
  );
}

describe("shouldSendBacklog2026CompleteAfterSubmit", () => {
  it("requires non-empty obligation, zero missing, month in obligation, and exactly one revision", () => {
    expect(
      shouldSendBacklog2026CompleteAfterSubmit({
        obligationMonths: [],
        missingMonthsAfterSubmit: [],
        submittedMonth: "2026-12-01",
        reportRevisionCount: 1,
      }),
    ).toBe(false);
    expect(
      shouldSendBacklog2026CompleteAfterSubmit({
        obligationMonths: OBLIGATION_2026_FULL,
        missingMonthsAfterSubmit: ["2026-11-01"],
        submittedMonth: "2026-12-01",
        reportRevisionCount: 1,
      }),
    ).toBe(false);
    expect(
      shouldSendBacklog2026CompleteAfterSubmit({
        obligationMonths: OBLIGATION_2026_FULL,
        missingMonthsAfterSubmit: [],
        submittedMonth: "2027-01-01",
        reportRevisionCount: 1,
      }),
    ).toBe(false);
    expect(
      shouldSendBacklog2026CompleteAfterSubmit({
        obligationMonths: OBLIGATION_2026_FULL,
        missingMonthsAfterSubmit: [],
        submittedMonth: "2026-12-01",
        reportRevisionCount: 2,
      }),
    ).toBe(false);
    expect(
      shouldSendBacklog2026CompleteAfterSubmit({
        obligationMonths: OBLIGATION_2026_FULL,
        missingMonthsAfterSubmit: [],
        submittedMonth: "2026-12-01",
        reportRevisionCount: 1,
      }),
    ).toBe(true);
  });
});

describe("maybeSendBacklog2026CompleteMailWithDeps", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sendClaimedNotification.mockResolvedValue("sent");
    countReportRevisionsForReport.mockResolvedValue(1);
  });

  it("sends when completing 2026 submit with one revision", async () => {
    setupTrainerReporting("2026-01-01");
    reportsSubmitted(OBLIGATION_2026_FULL);
    await maybeSendBacklog2026CompleteMailWithDeps(TRAINER_ID, completingTrigger, baseDeps);
    expect(countReportRevisionsForReport).toHaveBeenCalledWith(baseDeps.client, REPORT_ID);
    expect(sendClaimedNotification).toHaveBeenCalledTimes(1);
  });

  it("sends when first submit has one revision after several draft saves", async () => {
    setupTrainerReporting("2026-01-01");
    reportsSubmitted(OBLIGATION_2026_FULL);
    countReportRevisionsForReport.mockResolvedValue(1);
    await maybeSendBacklog2026CompleteMailWithDeps(TRAINER_ID, completingTrigger, baseDeps);
    expect(sendClaimedNotification).toHaveBeenCalledTimes(1);
  });

  it("does not send on AD-50 re-submit with a second revision", async () => {
    setupTrainerReporting("2026-01-01");
    reportsSubmitted(OBLIGATION_2026_FULL);
    countReportRevisionsForReport.mockResolvedValue(2);
    await maybeSendBacklog2026CompleteMailWithDeps(TRAINER_ID, completingTrigger, baseDeps);
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("does not send for 2027 registrant with no 2026 obligation", async () => {
    setupTrainerReporting("2027-01-01");
    reportsSubmitted(["2027-01-01"]);
    await maybeSendBacklog2026CompleteMailWithDeps(
      TRAINER_ID,
      { reportId: REPORT_ID, submittedMonth: "2027-01-01" },
      baseDeps,
    );
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("does not send when already complete trainer submits a 2027 month", async () => {
    setupTrainerReporting("2026-01-01");
    reportsSubmitted(OBLIGATION_2026_FULL);
    await maybeSendBacklog2026CompleteMailWithDeps(
      TRAINER_ID,
      { reportId: REPORT_ID, submittedMonth: "2027-03-01" },
      baseDeps,
    );
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("does not send while months remain missing", async () => {
    setupTrainerReporting("2026-01-01");
    reportsSubmitted(OBLIGATION_2026_FULL.filter((m) => m !== "2026-12-01"));
    await maybeSendBacklog2026CompleteMailWithDeps(
      TRAINER_ID,
      { reportId: REPORT_ID, submittedMonth: "2026-11-01" },
      baseDeps,
    );
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("skips ineligible recipients", async () => {
    resolveAutomatedTrainerMailRecipient.mockResolvedValue(null);
    await maybeSendBacklog2026CompleteMailWithDeps(TRAINER_ID, completingTrigger, baseDeps);
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("does not resend when claim returns skipped", async () => {
    setupTrainerReporting("2026-01-01");
    reportsSubmitted(OBLIGATION_2026_FULL);
    sendClaimedNotification.mockResolvedValue("skipped");
    await maybeSendBacklog2026CompleteMailWithDeps(TRAINER_ID, completingTrigger, baseDeps);
    expect(sendClaimedNotification).toHaveBeenCalledTimes(1);
    expect(sendClaimedNotification.mock.calls[0]?.[0]?.dedupeKey).toBe(
      buildBacklog2026CompleteDedupeKey(TRAINER_ID),
    );
  });
});

describe("maybeSendBacklog2026CompleteMailAfterSubmit", () => {
  it("swallows errors from the send path", async () => {
    resolveAutomatedTrainerMailRecipient.mockRejectedValue(new Error("m11 down"));
    await expect(
      maybeSendBacklog2026CompleteMailAfterSubmit(TRAINER_ID, completingTrigger, {
        client: {} as never,
        mailSender: createFakeMailSender(),
        siteUrl: "https://panel.example.com",
        technicalEmails: new Set<string>(),
      }),
    ).resolves.toBeUndefined();
  });
});
