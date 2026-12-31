import { beforeEach, describe, expect, it, vi } from "vitest";

import { runReminderPass } from "@/app/api/cron/notices/run-reminder-pass";
import { warsawInstant } from "@/lib/dates/warsaw";
import { isExcludedAutomatedEmail } from "@/lib/mail/recipient-filter";
import { createFakeWatcherPing } from "@/lib/n8n/fake-watcher-ping";

const readAppConfig = vi.fn();
const listReminderTrainerCandidates = vi.fn();
const loadConfirmedTrainerEmails = vi.fn();
const readTrainerReportingWindow = vi.fn();
const listMonthlyReportsForTrainer = vi.fn();
const listPendingDedupeKeys = vi.fn();
const isReportMonthSubmitted = vi.fn();
const listActiveAdminMailRecipients = vi.fn();
const listSubmittedTrainerIdsForMonth = vi.fn();

vi.mock("@/app/api/cron/notices/repositories/cron-trainer-reporting-repository", () => ({
  readAppConfig: (...args: unknown[]) => readAppConfig(...args),
  listReminderTrainerCandidates: (...args: unknown[]) => listReminderTrainerCandidates(...args),
  loadConfirmedTrainerEmails: (...args: unknown[]) => loadConfirmedTrainerEmails(...args),
  readTrainerReportingWindow: (...args: unknown[]) => readTrainerReportingWindow(...args),
  listMonthlyReportsForTrainer: (...args: unknown[]) => listMonthlyReportsForTrainer(...args),
  listActiveAdminMailRecipients: (...args: unknown[]) => listActiveAdminMailRecipients(...args),
  listSubmittedTrainerIdsForMonth: (...args: unknown[]) => listSubmittedTrainerIdsForMonth(...args),
}));

vi.mock("@/app/api/cron/notices/repositories/notification-sends-repository", () => ({
  listPendingDedupeKeys: (...args: unknown[]) => listPendingDedupeKeys(...args),
  isReportMonthSubmitted: (...args: unknown[]) => isReportMonthSubmitted(...args),
}));

vi.mock("@/app/api/cron/notices/orphan-storage-sweep", () => ({
  sweepOrphanWorkshopFiles: async () => ({ deleted: 0, scanned: 0 }),
}));

const sendClaimedNotification = vi.fn();
vi.mock("@/lib/mail/notify", () => ({
  sendClaimedNotification: (...args: unknown[]) => sendClaimedNotification(...args),
}));

const TRAINER_ID = "11111111-1111-4111-8111-111111111111";
const NOW = warsawInstant(2027, 1, 1, 8, 30);

const baseDeps = {
  now: NOW,
  mailSender: { send: async () => ({ ok: true as const }) },
  watcher: createFakeWatcherPing(),
  siteUrl: "https://panel.example.com",
  technicalEmails: new Set(["tech@example.com"]),
};

function setupEligibleTrainer(email: string) {
  readAppConfig.mockResolvedValue({
    reportingDeadlineDay: 5,
    reportingStartMonth: "2026-01-01",
    launchAt: new Date("2020-01-01T00:00:00Z"),
  });
  listReminderTrainerCandidates.mockResolvedValue([{ trainerId: TRAINER_ID, firstName: "Anna" }]);
  loadConfirmedTrainerEmails.mockResolvedValue(new Map([[TRAINER_ID, email]]));
  readTrainerReportingWindow.mockResolvedValue({
    trainerId: TRAINER_ID,
    firstReportingMonth: "2026-01-01",
    finalReportingMonth: null,
    firstName: "Anna",
    lastName: null,
  });
  listMonthlyReportsForTrainer.mockResolvedValue([]);
  listPendingDedupeKeys.mockResolvedValue(new Set());
  isReportMonthSubmitted.mockResolvedValue(false);
  listActiveAdminMailRecipients.mockResolvedValue([]);
  listSubmittedTrainerIdsForMonth.mockResolvedValue(new Set());
  sendClaimedNotification.mockResolvedValue("sent");
}

describe("M10 recipient filter (reuses cron candidate path)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it("documents automated email exclusions used by the pass", () => {
    const technical = new Set(["ops@example.com"]);
    expect(isExcludedAutomatedEmail("ops@example.com", technical)).toBe(true);
    expect(isExcludedAutomatedEmail("trainer@example.com", technical)).toBe(true);
    expect(isExcludedAutomatedEmail("bad@host.invalid", technical)).toBe(true);
    expect(isExcludedAutomatedEmail("ok@cron.test", technical)).toBe(false);
  });

  it("does not send M10 when email is excluded", async () => {
    setupEligibleTrainer("trainer@example.com");
    await runReminderPass({} as never, baseDeps);
    const digestCalls = sendClaimedNotification.mock.calls.filter(
      (call) => call[0]?.kind === "backlog_2026_digest",
    );
    expect(digestCalls).toHaveLength(0);
  });

  it("sends M10 for eligible non-excluded trainer on cadence day", async () => {
    setupEligibleTrainer("trainer@cron.test");
    await runReminderPass({} as never, baseDeps);
    const digestCalls = sendClaimedNotification.mock.calls.filter(
      (call) => call[0]?.kind === "backlog_2026_digest",
    );
    expect(digestCalls).toHaveLength(1);
    expect(digestCalls[0]?.[0]?.dedupeKey).toBe(
      `backlog_2026_digest:${TRAINER_ID}:2027-01-01`,
    );
  });

  it("does not claim backlog_2026_digest before 2027-01-01 anchor", async () => {
    setupEligibleTrainer("trainer@cron.test");
    await runReminderPass({} as never, {
      ...baseDeps,
      now: warsawInstant(2026, 12, 31, 8, 30),
    });
    const digestCalls = sendClaimedNotification.mock.calls.filter(
      (call) => call[0]?.kind === "backlog_2026_digest",
    );
    expect(digestCalls).toHaveLength(0);
  });

  it("does not claim backlog_2026_digest on non-cadence day after anchor", async () => {
    setupEligibleTrainer("trainer@cron.test");
    await runReminderPass({} as never, {
      ...baseDeps,
      now: warsawInstant(2027, 1, 2, 8, 30),
    });
    const digestCalls = sendClaimedNotification.mock.calls.filter(
      (call) => call[0]?.kind === "backlog_2026_digest",
    );
    expect(digestCalls).toHaveLength(0);
  });

  it("skips M10 when trainer has no reporting window", async () => {
    setupEligibleTrainer("trainer@cron.test");
    readTrainerReportingWindow.mockResolvedValue(null);
    await runReminderPass({} as never, baseDeps);
    const digestCalls = sendClaimedNotification.mock.calls.filter(
      (call) => call[0]?.kind === "backlog_2026_digest",
    );
    expect(digestCalls).toHaveLength(0);
  });
});
