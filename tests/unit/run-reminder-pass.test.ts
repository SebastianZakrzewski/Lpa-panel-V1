import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { runReminderPass } from "@/app/api/cron/notices/run-reminder-pass";
import { warsawInstant } from "@/lib/dates/warsaw";
import type { MailSender } from "@/lib/mail/mail-sender";
import type { Database } from "@/lib/supabase/database.types";

const TRAINER_SENDS = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const TRAINER_SKIP_UNCONFIRMED = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const TRAINER_SKIP_TECHNICAL = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const PERIOD_MONTH = "2026-02-01";
const EXPECTED_IDEMPOTENCY_KEY = `${TRAINER_SENDS}:month_reminder:${PERIOD_MONTH}`;

const sweepOrphanWorkshopFiles = vi.fn();
const listPendingSendKeys = vi.fn();
const listTrainerRoleUserIds = vi.fn();
const readTrainerReportingWindow = vi.fn();
const readAppConfig = vi.fn();
const listMonthlyReportsForTrainer = vi.fn();
const claimNotificationSend = vi.fn();
const markNotificationSent = vi.fn();

vi.mock("@/app/api/cron/notices/orphan-storage-sweep", () => ({
  sweepOrphanWorkshopFiles: (...args: unknown[]) => sweepOrphanWorkshopFiles(...args),
}));

vi.mock("@/app/api/cron/notices/repositories/notification-sends-repository", () => ({
  listPendingSendKeys: (...args: unknown[]) => listPendingSendKeys(...args),
  claimNotificationSend: (...args: unknown[]) => claimNotificationSend(...args),
  markNotificationSent: (...args: unknown[]) => markNotificationSent(...args),
}));

vi.mock("@/app/api/cron/notices/repositories/cron-trainer-reporting-repository", () => ({
  listTrainerRoleUserIds: (...args: unknown[]) => listTrainerRoleUserIds(...args),
  readTrainerReportingWindow: (...args: unknown[]) => readTrainerReportingWindow(...args),
  readAppConfig: (...args: unknown[]) => readAppConfig(...args),
  listMonthlyReportsForTrainer: (...args: unknown[]) => listMonthlyReportsForTrainer(...args),
}));

function createAuthClient(getUserById: ReturnType<typeof vi.fn>) {
  return {
    auth: { admin: { getUserById } },
  } as unknown as SupabaseClient<Database, "lpa">;
}

describe("runReminderPass recipient gating (E05-REQ-27..30)", () => {
  const now = warsawInstant(2026, 3, 1, 8, 0);
  const send = vi.fn<MailSender["send"]>(async () => ({ ok: true as const }));
  const watcher = { ping: vi.fn(async () => undefined) };

  beforeEach(() => {
    vi.clearAllMocks();
    sweepOrphanWorkshopFiles.mockResolvedValue({ deleted: 0, scanned: 0 });
    listPendingSendKeys.mockResolvedValue(new Set());
    readAppConfig.mockResolvedValue({
      reportingDeadlineDay: 5,
      reportingStartMonth: "2026-01-01",
    });
    listMonthlyReportsForTrainer.mockResolvedValue([]);
    claimNotificationSend.mockResolvedValue({
      id: "send-row-1",
      trainerId: TRAINER_SENDS,
      kind: "month_reminder",
      periodMonth: PERIOD_MONTH,
      sentAt: null,
    });
    markNotificationSent.mockResolvedValue(undefined);
    readTrainerReportingWindow.mockImplementation(async (_client: unknown, trainerId: string) => ({
      trainerId,
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: null,
    }));
  });

  it("excludes unconfirmed email (E05-REQ-27)", async () => {
    listTrainerRoleUserIds.mockResolvedValue([TRAINER_SKIP_UNCONFIRMED]);
    const getUserById = vi.fn(async () => ({
      data: {
        user: {
          email: "unconfirmed@example.com",
          email_confirmed_at: null,
        },
      },
      error: null,
    }));
    await runReminderPass(createAuthClient(getUserById), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });
    expect(send).not.toHaveBeenCalled();
    expect(markNotificationSent).not.toHaveBeenCalled();
  });

  it("only evaluates users returned as trainer role ids (E05-REQ-28)", async () => {
    const NON_TRAINER_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
    listTrainerRoleUserIds.mockResolvedValue([TRAINER_SENDS]);
    const getUserById = vi.fn(async () => ({
      data: {
        user: {
          email: "trainer@example.com",
          email_confirmed_at: "2026-01-01T00:00:00Z",
        },
      },
      error: null,
    }));
    await runReminderPass(createAuthClient(getUserById), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });
    expect(readTrainerReportingWindow).toHaveBeenCalledTimes(1);
    expect(readTrainerReportingWindow).toHaveBeenCalledWith(
      expect.anything(),
      TRAINER_SENDS,
    );
    expect(readTrainerReportingWindow).not.toHaveBeenCalledWith(
      expect.anything(),
      NON_TRAINER_ID,
    );
    expect(getUserById).not.toHaveBeenCalledWith(NON_TRAINER_ID);
  });

  it("excludes technical email with case-insensitive trimmed match (E05-REQ-29, E05-REQ-30)", async () => {
    listTrainerRoleUserIds.mockResolvedValue([TRAINER_SKIP_TECHNICAL]);
    const getUserById = vi.fn(async () => ({
      data: {
        user: {
          email: " BACKUP@example.com ",
          email_confirmed_at: "2026-01-01T00:00:00Z",
        },
      },
      error: null,
    }));
    await runReminderPass(createAuthClient(getUserById), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(["backup@example.com"]),
    });
    expect(send).not.toHaveBeenCalled();
  });

  it("sends mail for a confirmed trainer inbox (E05-REQ-27 positive)", async () => {
    listTrainerRoleUserIds.mockResolvedValue([TRAINER_SENDS]);
    const getUserById = vi.fn(async () => ({
      data: {
        user: {
          email: "trainer@example.com",
          email_confirmed_at: "2026-01-01T00:00:00Z",
        },
      },
      error: null,
    }));
    const summary = await runReminderPass(createAuthClient(getUserById), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(["backup@example.com"]),
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(summary.mailAttempted).toBe(1);
    expect(summary.mailAccepted).toBe(1);
    expect(markNotificationSent).toHaveBeenCalledTimes(1);
  });

  it("passes exact idempotency key to the mail adapter (E05-REQ-21)", async () => {
    listTrainerRoleUserIds.mockResolvedValue([TRAINER_SENDS]);
    const getUserById = vi.fn(async () => ({
      data: {
        user: {
          email: "trainer@example.com",
          email_confirmed_at: "2026-01-01T00:00:00Z",
        },
      },
      error: null,
    }));
    await runReminderPass(createAuthClient(getUserById), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });
    expect(send.mock.calls).toHaveLength(1);
    const mail = send.mock.calls[0]![0]!;
    expect(mail.idempotencyKey).toBe(EXPECTED_IDEMPOTENCY_KEY);
  });
});

describe("runReminderPass failure containment (E05-REQ-06, E05-REQ-23)", () => {
  const now = warsawInstant(2026, 3, 1, 8, 0);
  const watcher = { ping: vi.fn(async () => undefined) };

  beforeEach(() => {
    vi.clearAllMocks();
    listPendingSendKeys.mockResolvedValue(new Set());
    readAppConfig.mockResolvedValue({
      reportingDeadlineDay: 5,
      reportingStartMonth: "2026-01-01",
    });
    listMonthlyReportsForTrainer.mockResolvedValue([]);
    markNotificationSent.mockResolvedValue(undefined);
    readTrainerReportingWindow.mockImplementation(async (_client: unknown, trainerId: string) => ({
      trainerId,
      firstReportingMonth: "2026-01-01",
      finalReportingMonth: null,
    }));
  });

  it("continues reminders when orphan storage sweep fails (E05-REQ-06)", async () => {
    sweepOrphanWorkshopFiles.mockRejectedValue(new Error("storage unavailable"));
    listTrainerRoleUserIds.mockResolvedValue([TRAINER_SENDS]);
    const send = vi.fn<MailSender["send"]>(async () => ({ ok: true as const }));
    claimNotificationSend.mockResolvedValue({
      id: "send-row-1",
      trainerId: TRAINER_SENDS,
      kind: "month_reminder",
      periodMonth: PERIOD_MONTH,
      sentAt: null,
    });
    const getUserById = vi.fn(async () => ({
      data: {
        user: {
          email: "trainer@example.com",
          email_confirmed_at: "2026-01-01T00:00:00Z",
        },
      },
      error: null,
    }));

    const summary = await runReminderPass(createAuthClient(getUserById), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });

    expect(summary.orphanDeleted).toBe(0);
    expect(summary.orphanScanned).toBe(0);
    expect(summary.mailAccepted).toBe(1);
    expect(watcher.ping).toHaveBeenCalledTimes(1);
  });

  it("isolates mail send throws so other recipients still send (E05-REQ-23)", async () => {
    const TRAINER_OTHER = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
    sweepOrphanWorkshopFiles.mockResolvedValue({ deleted: 0, scanned: 0 });
    listTrainerRoleUserIds.mockResolvedValue([TRAINER_SENDS, TRAINER_OTHER]);
    const send = vi.fn<MailSender["send"]>(async () => {
      if (send.mock.calls.length === 1) {
        throw new Error("provider timeout");
      }
      return { ok: true as const };
    });
    claimNotificationSend.mockImplementation(
      async (_client: unknown, trainerId: string) => ({
        id: `send-row-${trainerId}`,
        trainerId,
        kind: "month_reminder" as const,
        periodMonth: PERIOD_MONTH,
        sentAt: null,
      }),
    );
    const getUserById = vi.fn(async (id: string) => ({
      data: {
        user: {
          email: `${id}@example.com`,
          email_confirmed_at: "2026-01-01T00:00:00Z",
        },
      },
      error: null,
    }));

    const summary = await runReminderPass(createAuthClient(getUserById), {
      now,
      mailSender: { send },
      watcher,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });

    expect(summary.mailAttempted).toBe(2);
    expect(summary.mailAccepted).toBe(1);
    expect(markNotificationSent).toHaveBeenCalledTimes(1);
  });
});