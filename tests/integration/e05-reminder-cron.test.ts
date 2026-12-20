import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { isOlderThan24Hours, sweepOrphanWorkshopFiles } from "@/app/api/cron/notices/orphan-storage-sweep";
import { runReminderPass } from "@/app/api/cron/notices/run-reminder-pass";
import { warsawInstant } from "@/lib/dates/warsaw";
import { createFakeWatcherPing } from "@/lib/n8n/fake-watcher-ping";
import type { Database } from "@/lib/supabase/database.types";
import { callChooseZeroMonthlyReport } from "@/features/report/repositories/monthly-reports-repository";
import { callSubmitMonthlyReport } from "@/features/report/repositories/workshops-repository";
import { sendClaimedNotification } from "@/lib/mail/notify";

import {
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
} from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

function createLpaServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient<Database>(url, serviceKey, {
    db: { schema: "lpa" },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Cron recipient filter excludes @example.com; use a non-excluded domain for pass tests. */
async function ensureCronDeliverableEmail(
  admin: ReturnType<typeof createLpaServiceClient>,
  userId: string,
): Promise<string> {
  const email = `trener-${crypto.randomUUID()}@cron.test`;
  const { error } = await admin.auth.admin.updateUserById(userId, { email });
  expect(error).toBeNull();
  return email;
}

describe("integration / E05 reminder cron", () => {
  it.skipIf(!hasLocalSupabase)("atomic claim RPC and mark sent", async () => {
    const trainer = await createTrainerFixture();
    const admin = createLpaServiceClient();
    const dedupeKey = `month_reminder:${trainer.userId}:2026-02`;

    const { data: first, error: firstError } = await admin.rpc("claim_notification_send", {
      p_dedupe_key: dedupeKey,
      p_kind: "month_reminder",
      p_trainer_id: trainer.userId,
      p_recipient_user_id: trainer.userId,
      p_period_month: "2026-02-01",
      p_subject_key: "month_reminder",
    });
    expect(firstError).toBeNull();
    expect(first).toBe(true);

    const { data: second } = await admin.rpc("claim_notification_send", {
      p_dedupe_key: dedupeKey,
      p_kind: "month_reminder",
      p_trainer_id: trainer.userId,
      p_recipient_user_id: trainer.userId,
      p_period_month: "2026-02-01",
      p_subject_key: "month_reminder",
    });
    expect(second).toBe(false);

    await admin.rpc("mark_notification_send_sent", { p_dedupe_key: dedupeKey });
    const { data } = await admin
      .from("notification_sends")
      .select("sent_at")
      .eq("dedupe_key", dedupeKey)
      .single();
    expect(data?.sent_at).not.toBeNull();

    await admin.from("notification_sends").delete().eq("dedupe_key", dedupeKey);
  });

  it.skipIf(!hasLocalSupabase)("orphan sweep keeps referenced and fresh objects", async () => {
    const trainer = await createTrainerFixture();
    const admin = createLpaServiceClient();
    const bucket = admin.storage.from("lpa-workshop-files");

    const staleKey = `${trainer.userId}/orphan-stale/${crypto.randomUUID()}`;
    const attachedKey = `${trainer.userId}/orphan-attached/${crypto.randomUUID()}`;
    const freshKey = `${trainer.userId}/orphan-fresh/${crypto.randomUUID()}`;

    const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46]);
    const uploadOpts = { contentType: "application/pdf", upsert: true } as const;

    const staleUpload = await bucket.upload(staleKey, pdf, uploadOpts);
    expect(staleUpload.error).toBeNull();
    const attachedUpload = await bucket.upload(attachedKey, pdf, uploadOpts);
    expect(attachedUpload.error).toBeNull();

    const workshopId = crypto.randomUUID();
    const { error: workshopError } = await trainer.client.from("workshops").insert({
      id: workshopId,
      trainer_id: trainer.userId,
      organizer: "own",
      own_pricing: "unpaid",
      state: "draft",
      delivery_date: "2026-05-10",
      report_month: "2026-05-01",
    });
    expect(workshopError).toBeNull();

    const { error: docError } = await trainer.client.from("workshop_documents").insert({
      workshop_id: workshopId,
      trainer_id: trainer.userId,
      object_key: attachedKey,
      mime_type: "application/pdf",
      size_bytes: pdf.length,
      original_name: "proof.pdf",
      created_by: trainer.userId,
    });
    expect(docError).toBeNull();

    const sweepNow = new Date(Date.now() + 25 * 60 * 60 * 1000);
    expect(isOlderThan24Hours(new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(), sweepNow)).toBe(
      true,
    );

    const firstSweep = await sweepOrphanWorkshopFiles(admin, sweepNow);
    expect(firstSweep.deleted).toBeGreaterThanOrEqual(1);

    const { data: staleList } = await bucket.list(`${trainer.userId}/orphan-stale`);
    expect((staleList ?? []).length).toBe(0);

    const { data: attachedList } = await bucket.list(`${trainer.userId}/orphan-attached`);
    expect((attachedList ?? []).length).toBeGreaterThan(0);

    const freshUpload = await bucket.upload(freshKey, pdf, uploadOpts);
    expect(freshUpload.error).toBeNull();

    const secondSweep = await sweepOrphanWorkshopFiles(admin, new Date());
    expect(secondSweep.deleted).toBe(0);

    const { data: freshList } = await bucket.list(`${trainer.userId}/orphan-fresh`);
    expect((freshList ?? []).length).toBeGreaterThan(0);
  });

  it.skipIf(!hasLocalSupabase)(
    "failed mail leaves claim row with sent_at null for retry",
    async () => {
      const trainer = await createTrainerFixture();
      const admin = createLpaServiceClient();
      await ensureCronDeliverableEmail(admin, trainer.userId);
      const periodMonth = "2026-02-01";
      const now = warsawInstant(2026, 3, 1, 8, 0);

      const summary = await runReminderPass(admin, {
        now,
        mailSender: {
          send: async () => ({ ok: false, retryable: true }),
        },
        watcher: createFakeWatcherPing(),
        siteUrl: "http://127.0.0.1:3000",
        technicalEmails: new Set(),
      });

      expect(summary.mailAccepted).toBe(0);
      expect(summary.mailAttempted).toBeGreaterThanOrEqual(1);

      const { data: row, error } = await admin
        .from("notification_sends")
        .select("id, sent_at, kind, period_month, trainer_id, dedupe_key, attempts")
        .eq("trainer_id", trainer.userId)
        .eq("kind", "month_reminder")
        .eq("period_month", periodMonth)
        .maybeSingle();
      expect(error).toBeNull();
      expect(row).not.toBeNull();
      expect(row!.sent_at).toBeNull();
      expect(row!.attempts).toBeGreaterThanOrEqual(1);

      await admin.from("notification_sends").delete().eq("dedupe_key", row!.dedupe_key);
    },
  );

  it.skipIf(!hasLocalSupabase)("sendClaimedNotification respects claim skip", async () => {
    const trainer = await createTrainerFixture();
    const admin = createLpaServiceClient();
    const dedupeKey = `month_reminder:${trainer.userId}:2026-03`;

    await admin.rpc("claim_notification_send", {
      p_dedupe_key: dedupeKey,
      p_kind: "month_reminder",
      p_trainer_id: trainer.userId,
      p_recipient_user_id: trainer.userId,
      p_period_month: "2026-03-01",
      p_subject_key: "month_reminder",
    });

    const outcome = await sendClaimedNotification({
      client: admin,
      dedupeKey,
      kind: "month_reminder",
      trainerId: trainer.userId,
      recipientUserId: trainer.userId,
      periodMonth: "2026-03-01",
      subjectKey: "month_reminder",
      to: trainer.email,
      subject: "test",
      html: "<p>x</p>",
      text: "x",
      mailSender: { send: async () => ({ ok: true }) },
    });
    expect(outcome).toBe("skipped");

    await admin.from("notification_sends").delete().eq("dedupe_key", dedupeKey);
  });

  it.skipIf(!hasLocalSupabase)(
    "M8 admin overdue summary on day after deadline from 09:00 Warsaw",
    async () => {
      const adminClient = createLpaServiceClient();
      const periodMonth = "2026-12-01";

      const trainerSubmitted = await createTrainerFixture();
      const trainerMissing = await createTrainerFixture();
      const adminFixture = await createTrainerFixture();

      await ensureCronDeliverableEmail(adminClient, trainerSubmitted.userId);
      await ensureCronDeliverableEmail(adminClient, trainerMissing.userId);
      const adminEmail = await ensureCronDeliverableEmail(adminClient, adminFixture.userId);

      const { error: adminRoleError } = await adminClient
        .from("user_roles")
        .upsert({ user_id: adminFixture.userId, role: "admin" });
      expect(adminRoleError).toBeNull();

      for (const trainerId of [trainerSubmitted.userId, trainerMissing.userId, adminFixture.userId]) {
        const { error } = await adminClient
          .from("trainers")
          .update({ first_reporting_month: "2026-01-01" })
          .eq("id", trainerId);
        expect(error).toBeNull();
      }

      const chosen = await callChooseZeroMonthlyReport(trainerSubmitted.client, periodMonth);
      expect(chosen.error).toBeNull();
      const report = Array.isArray(chosen.data) ? chosen.data[0] : chosen.data;
      expect(report).toBeTruthy();

      const zeroSubmit = await callSubmitMonthlyReport(
        trainerSubmitted.client,
        report!.id,
        report!.version,
        true,
      );
      expect(zeroSubmit.error).toBeNull();

      const mailSender = {
        send: async () => ({ ok: true as const }),
      };

      const runAt = warsawInstant(2027, 1, 6, 9, 5);
      const first = await runReminderPass(adminClient, {
        now: runAt,
        mailSender,
        watcher: createFakeWatcherPing(),
        siteUrl: "http://127.0.0.1:3000",
        technicalEmails: new Set(),
      });

      expect(first.adminSummaryAccepted).toBeGreaterThanOrEqual(1);

      const { data: row, error: rowError } = await adminClient
        .from("notification_sends")
        .select("dedupe_key, kind, sent_at, recipient_user_id")
        .eq("recipient_user_id", adminFixture.userId)
        .eq("kind", "admin_overdue_summary")
        .eq("period_month", periodMonth)
        .maybeSingle();
      expect(rowError).toBeNull();
      expect(row?.sent_at).not.toBeNull();
      expect(row?.kind).toBe("admin_overdue_summary");
      expect(adminEmail).toContain("@cron.test");

      const second = await runReminderPass(adminClient, {
        now: runAt,
        mailSender,
        watcher: createFakeWatcherPing(),
        siteUrl: "http://127.0.0.1:3000",
        technicalEmails: new Set(),
      });
      expect(second.adminSummarySkipped).toBeGreaterThanOrEqual(1);

      const early = await runReminderPass(adminClient, {
        now: warsawInstant(2027, 1, 6, 8, 30),
        mailSender,
        watcher: createFakeWatcherPing(),
        siteUrl: "http://127.0.0.1:3000",
        technicalEmails: new Set(),
      });
      expect(early.adminSummaryAttempted).toBe(0);

      if (row?.dedupe_key) {
        await adminClient.from("notification_sends").delete().eq("dedupe_key", row.dedupe_key);
      }
      await adminClient
        .from("monthly_reports")
        .delete()
        .eq("trainer_id", trainerSubmitted.userId)
        .eq("month", periodMonth);
    },
  );
});