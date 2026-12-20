import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { runReminderPass } from "@/app/api/cron/notices/run-reminder-pass";
import { warsawInstant } from "@/lib/dates/warsaw";
import type { MailSender } from "@/lib/mail/mail-sender";
import type { Database } from "@/lib/supabase/database.types";

const TRAINER_SENDS = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const TRAINER_SKIP_UNCONFIRMED = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const TRAINER_SKIP_TECHNICAL = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const TRAINER_ADMIN = "ffffffff-ffff-4fff-8fff-ffffffffffff";
const PERIOD_MONTH = "2026-02-01";
const EXPECTED_IDEMPOTENCY_KEY = `month_reminder:${TRAINER_SENDS}:2026-02`;

const sweepOrphanWorkshopFiles = vi.fn();
const listPendingDedupeKeys = vi.fn();
const listReminderTrainerCandidates = vi.fn();
const loadConfirmedTrainerEmails = vi.fn();
const readTrainerReportingWindow = vi.fn();
const readAppConfig = vi.fn();
const listMonthlyReportsForTrainer = vi.fn();
const isReportMonthSubmitted = vi.fn();
const sendClaimedNotification = vi.fn();

vi.mock("@/app/api/cron/notices/orphan-storage-sweep", () => ({
  sweepOrphanWorkshopFiles: (...args: unknown[]) => sweepOrphanWorkshopFiles(...args),
}));

vi.mock("@/app/api/cron/notices/repositories/notification-sends-repository", () => ({
  listPendingDedupeKeys: (...args: unknown[]) => listPendingDedupeKeys(...args),
  isReportMonthSubmitted: (...args: unknown[]) => isReportMonthSubmitted(...args),
}));

vi.mock("@/app/api/cron/notices/repositories/cron-trainer-reporting-repository", () => ({
  listReminderTrainerCandidates: (...args: unknown[]) => listReminderTrainerCandidates(...args),
  loadConfirmedTrainerEmails: (...args: unknown[]) => loadConfirmedTrainerEmails(...args),
  readTrainerReportingWindow: (...args: unknown[]) => readTrainerReportingWindow(...args),
  readAppConfig: (...args: unknown[]) => readAppConfig(...args),
  listMonthlyReportsForTrainer: (...args: unknown[]) => listMonthlyReportsForTrainer(...args),
}));

vi.mock("@/lib/mail/notify", () => ({
  sendClaimedNotification: (...args: unknown[]) => sendClaimedNotification(...args),
}));

function createClientStub() {
  return {} as SupabaseClient<Database, "lpa">;
}

describe("runReminderPass recipient gating", () => {
  const now = warsawInstant(2026, 3, 1, 8, 0);
  const send = vi.fn<MailSender["send"]>(async () => ({ ok: true as const }));
  const watcher = { ping: vi.fn(async () => undefined) };

  beforeEach(() => {
    vi.clearAllMocks();
    sweepOrphanWorkshopFiles.mockResolvedValue({ deleted: 0, scanned: 0 });
    listPendingDedupeKeys.mockResolvedValue(new Set());
    readAppConfig.mockResolvedValue({
      reportingDeadlineDay: 5,
      reportingStartMonth: "2026-01-01",
      launchAt: new Date("2020-01-01T00:00:00Z"),
    });
    listMonthlyReportsForTrainer.mockResolvedValue([]);
    isReportMonthSubmitted.mockResolvedValue(false);
    sendClaimedNotification.mockResolvedValue("sent");
    readTrainerReportingWindow.mockImplementation(async (_client: unknown, trainerId: string) => ({
      trainerId,
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: null,
      firstName: "Anna",
    }));
  });

  it("excludes unconfirmed email (no inbox in bulk map)", async () => {
    listReminderTrainerCandidates.mockResolvedValue([
      { trainerId: TRAINER_SKIP_UNCONFIRMED, firstName: "X" },
    ]);
    loadConfirmedTrainerEmails.mockResolvedValue(new Map());

    await runReminderPass(createClientStub(), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("does not process admin trainers (pre-filtered candidate list)", async () => {
    listReminderTrainerCandidates.mockResolvedValue([{ trainerId: TRAINER_SENDS, firstName: "A" }]);
    loadConfirmedTrainerEmails.mockResolvedValue(
      new Map([[TRAINER_SENDS, "trainer@example.com"]]),
    );

    await runReminderPass(createClientStub(), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });
    expect(readTrainerReportingWindow).not.toHaveBeenCalledWith(
      expect.anything(),
      TRAINER_ADMIN,
    );
  });

  it("excludes technical and @example.com inboxes", async () => {
    listReminderTrainerCandidates.mockResolvedValue([
      { trainerId: TRAINER_SKIP_TECHNICAL, firstName: "T" },
    ]);
    loadConfirmedTrainerEmails.mockResolvedValue(
      new Map([[TRAINER_SKIP_TECHNICAL, " BACKUP@example.com "]]),
    );

    await runReminderPass(createClientStub(), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(["backup@example.com"]),
    });
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("excludes *.invalid domain", async () => {
    listReminderTrainerCandidates.mockResolvedValue([
      { trainerId: TRAINER_SKIP_TECHNICAL, firstName: "T" },
    ]);
    loadConfirmedTrainerEmails.mockResolvedValue(
      new Map([[TRAINER_SKIP_TECHNICAL, "user@mail.invalid"]]),
    );

    await runReminderPass(createClientStub(), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("sends mail for a confirmed trainer inbox", async () => {
    listReminderTrainerCandidates.mockResolvedValue([
      { trainerId: TRAINER_SENDS, firstName: "Anna" },
    ]);
    loadConfirmedTrainerEmails.mockResolvedValue(
      new Map([[TRAINER_SENDS, "trainer@firma.test"]]),
    );

    const summary = await runReminderPass(createClientStub(), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(["backup@example.com"]),
    });
    expect(sendClaimedNotification).toHaveBeenCalledTimes(1);
    expect(summary.mailAttempted).toBe(1);
    expect(summary.mailAccepted).toBe(1);
  });

  it("passes exact dedupe key to sendClaimedNotification", async () => {
    listReminderTrainerCandidates.mockResolvedValue([
      { trainerId: TRAINER_SENDS, firstName: "Anna" },
    ]);
    loadConfirmedTrainerEmails.mockResolvedValue(
      new Map([[TRAINER_SENDS, "trainer@firma.test"]]),
    );

    await runReminderPass(createClientStub(), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });
    expect(sendClaimedNotification.mock.calls[0]?.[0]?.dedupeKey).toBe(EXPECTED_IDEMPOTENCY_KEY);
  });

  it("skips send when report became submitted before claim", async () => {
    listReminderTrainerCandidates.mockResolvedValue([
      { trainerId: TRAINER_SENDS, firstName: "Anna" },
    ]);
    loadConfirmedTrainerEmails.mockResolvedValue(
      new Map([[TRAINER_SENDS, "trainer@firma.test"]]),
    );
    isReportMonthSubmitted.mockResolvedValue(true);

    const summary = await runReminderPass(createClientStub(), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });
    expect(sendClaimedNotification).not.toHaveBeenCalled();
    expect(summary.mailAttempted).toBe(0);
  });
});

describe("runReminderPass failure containment", () => {
  const now = warsawInstant(2026, 3, 1, 8, 0);
  const watcher = { ping: vi.fn(async () => undefined) };

  beforeEach(() => {
    vi.clearAllMocks();
    listPendingDedupeKeys.mockResolvedValue(new Set());
    readAppConfig.mockResolvedValue({
      reportingDeadlineDay: 5,
      reportingStartMonth: "2026-01-01",
      launchAt: new Date("2020-01-01T00:00:00Z"),
    });
    listMonthlyReportsForTrainer.mockResolvedValue([]);
    isReportMonthSubmitted.mockResolvedValue(false);
    readTrainerReportingWindow.mockImplementation(async (_client: unknown, trainerId: string) => ({
      trainerId,
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: null,
      firstName: "Anna",
    }));
  });

  it("continues reminders when orphan storage sweep fails", async () => {
    sweepOrphanWorkshopFiles.mockRejectedValue(new Error("storage unavailable"));
    listReminderTrainerCandidates.mockResolvedValue([
      { trainerId: TRAINER_SENDS, firstName: "A" },
    ]);
    loadConfirmedTrainerEmails.mockResolvedValue(
      new Map([[TRAINER_SENDS, "trainer@firma.test"]]),
    );
    sendClaimedNotification.mockResolvedValue("sent");
    const send = vi.fn<MailSender["send"]>(async () => ({ ok: true as const }));

    const summary = await runReminderPass(createClientStub(), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });

    expect(summary.orphanDeleted).toBe(0);
    expect(summary.mailAccepted).toBe(1);
    expect(watcher.ping).toHaveBeenCalledTimes(1);
  });

  it("counts failed claimed sends separately", async () => {
    listReminderTrainerCandidates.mockResolvedValue([
      { trainerId: TRAINER_SENDS, firstName: "A" },
    ]);
    loadConfirmedTrainerEmails.mockResolvedValue(
      new Map([[TRAINER_SENDS, "trainer@firma.test"]]),
    );
    sendClaimedNotification.mockResolvedValue("failed");
    const send = vi.fn<MailSender["send"]>(async () => ({ ok: false, retryable: true }));

    const summary = await runReminderPass(createClientStub(), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });

    expect(summary.mailAttempted).toBe(1);
    expect(summary.mailAccepted).toBe(0);
  });

  it("M5 deadline-day path plans deadline_day kind", async () => {
    const deadlineNow = warsawInstant(2026, 3, 5, 9, 0);
    listReminderTrainerCandidates.mockResolvedValue([
      { trainerId: TRAINER_SENDS, firstName: "A" },
    ]);
    loadConfirmedTrainerEmails.mockResolvedValue(
      new Map([[TRAINER_SENDS, "trainer@firma.test"]]),
    );
    sendClaimedNotification.mockResolvedValue("sent");

    await runReminderPass(createClientStub(), {
      now: deadlineNow,
      mailSender: { send: vi.fn() },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification.mock.calls[0]?.[0]?.kind).toBe("deadline_day");
  });
});