import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { isOlderThan24Hours, sweepOrphanWorkshopFiles } from "@/app/api/cron/notices/orphan-storage-sweep";
import { runReminderPass } from "@/app/api/cron/notices/run-reminder-pass";
import { warsawInstant } from "@/lib/dates/warsaw";
import { createFakeWatcherPing } from "@/lib/n8n/fake-watcher-ping";
import type { Database } from "@/lib/supabase/database.types";
import {
  claimNotificationSend,
  markNotificationSent,
} from "@/app/api/cron/notices/repositories/notification-sends-repository";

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

describe("integration / E05 reminder cron", () => {
  it.skipIf(!hasLocalSupabase)("claim and mark sent (E05-REQ-20..25)", async () => {
    const trainer = await createTrainerFixture();
    const admin = createLpaServiceClient();

    const row = await claimNotificationSend(
      admin,
      trainer.userId,
      "month_reminder",
      "2026-02-01",
    );
    expect(row.sentAt).toBeNull();

    const dup = await claimNotificationSend(
      admin,
      trainer.userId,
      "month_reminder",
      "2026-02-01",
    );
    expect(dup.id).toBe(row.id);

    await markNotificationSent(admin, row.id);
    const { data } = await admin
      .from("notification_sends")
      .select("sent_at")
      .eq("id", row.id)
      .single();
    expect(data?.sent_at).not.toBeNull();

    await admin.from("notification_sends").delete().eq("id", row.id);
  });

  it.skipIf(!hasLocalSupabase)("orphan sweep keeps referenced and fresh objects (E05-REQ-07, E05-REQ-08)", async () => {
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
    "failed mail leaves claim row with sent_at null for retry (E05-REQ-23, E05-REQ-24)",
    async () => {
      const trainer = await createTrainerFixture();
      const admin = createLpaServiceClient();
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
        .select("id, sent_at, kind, period_month, trainer_id")
        .eq("trainer_id", trainer.userId)
        .eq("kind", "month_reminder")
        .eq("period_month", periodMonth)
        .maybeSingle();
      expect(error).toBeNull();
      expect(row).not.toBeNull();
      expect(row!.sent_at).toBeNull();
      expect(row!.id).toBeTruthy();
      expect(row!.trainer_id).toBe(trainer.userId);

      await admin
        .from("notification_sends")
        .delete()
        .eq("trainer_id", trainer.userId)
        .eq("kind", "month_reminder")
        .eq("period_month", periodMonth);
    },
  );
});