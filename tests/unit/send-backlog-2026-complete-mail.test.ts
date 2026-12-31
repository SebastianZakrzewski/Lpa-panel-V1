import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildBacklog2026CompleteDedupeKey,
  maybeSendBacklog2026CompleteMailAfterSubmit,
  maybeSendBacklog2026CompleteMailWithDeps,
  shouldSendBacklog2026CompleteForMissingMonths,
} from "@/app/api/cron/notices/send-backlog-2026-complete-mail";
import { createFakeMailSender } from "@/lib/mail/fake-mail-sender";

const sendClaimedNotification = vi.fn();
const resolveAutomatedTrainerMailRecipient = vi.fn();
const readTrainerReportingWindow = vi.fn();
const readAppConfig = vi.fn();
const listMonthlyReportsForTrainer = vi.fn();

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
}));

const TRAINER_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

const baseDeps = {
  client: {} as never,
  mailSender: createFakeMailSender(),
  siteUrl: "https://panel.example.com",
  technicalEmails: new Set<string>(),
};

function setupCompleteTrainer(missing: string[]) {
  resolveAutomatedTrainerMailRecipient.mockResolvedValue({
    email: "trainer@cron.test",
    firstName: "Anna",
  });
  readTrainerReportingWindow.mockResolvedValue({
    trainerId: TRAINER_ID,
    firstReportingMonth: "2026-01-01",
    finalReportingMonth: null,
    firstName: "Anna",
    lastName: null,
  });
  readAppConfig.mockResolvedValue({
    reportingStartMonth: "2026-01-01",
    reportingDeadlineDay: 5,
    launchAt: new Date("2020-01-01T00:00:00Z"),
  });
  const submitted = [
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
  ].filter((month) => !missing.includes(month));
  listMonthlyReportsForTrainer.mockResolvedValue(
    submitted.map((month) => ({ month, submittedAt: new Date("2026-06-01") })),
  );
}

describe("shouldSendBacklog2026CompleteForMissingMonths", () => {
  it("is true only when no missing months remain", () => {
    expect(shouldSendBacklog2026CompleteForMissingMonths([])).toBe(true);
    expect(shouldSendBacklog2026CompleteForMissingMonths(["2026-03-01"])).toBe(false);
  });
});

describe("maybeSendBacklog2026CompleteMailWithDeps", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sendClaimedNotification.mockResolvedValue("sent");
  });

  it("sends once when last missing month is submitted", async () => {
    setupCompleteTrainer([]);
    await maybeSendBacklog2026CompleteMailWithDeps(TRAINER_ID, baseDeps);
    expect(sendClaimedNotification).toHaveBeenCalledTimes(1);
    expect(sendClaimedNotification.mock.calls[0]?.[0]?.kind).toBe("backlog_2026_complete");
    expect(sendClaimedNotification.mock.calls[0]?.[0]?.dedupeKey).toBe(
      buildBacklog2026CompleteDedupeKey(TRAINER_ID),
    );
  });

  it("does not send while months remain missing", async () => {
    setupCompleteTrainer(["2026-12-01"]);
    await maybeSendBacklog2026CompleteMailWithDeps(TRAINER_ID, baseDeps);
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("skips ineligible recipients", async () => {
    resolveAutomatedTrainerMailRecipient.mockResolvedValue(null);
    await maybeSendBacklog2026CompleteMailWithDeps(TRAINER_ID, baseDeps);
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("does not resend when claim returns skipped", async () => {
    setupCompleteTrainer([]);
    sendClaimedNotification.mockResolvedValue("skipped");
    await maybeSendBacklog2026CompleteMailWithDeps(TRAINER_ID, baseDeps);
    expect(sendClaimedNotification).toHaveBeenCalledTimes(1);
  });
});

describe("maybeSendBacklog2026CompleteMailAfterSubmit", () => {
  it("swallows errors from the send path", async () => {
    resolveAutomatedTrainerMailRecipient.mockRejectedValue(new Error("m11 down"));
    await expect(
      maybeSendBacklog2026CompleteMailAfterSubmit(TRAINER_ID, {
        client: {} as never,
        mailSender: createFakeMailSender(),
        siteUrl: "https://panel.example.com",
        technicalEmails: new Set<string>(),
      }),
    ).resolves.toBeUndefined();
  });
});