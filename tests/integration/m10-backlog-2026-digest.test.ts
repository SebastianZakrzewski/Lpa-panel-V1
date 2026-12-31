import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { runReminderPass } from "@/app/api/cron/notices/run-reminder-pass";
import { warsawInstant } from "@/lib/dates/warsaw";
import { createFakeWatcherPing } from "@/lib/n8n/fake-watcher-ping";
import type { Database } from "@/lib/supabase/database.types";

import { createTrainerFixture, hasLocalSupabaseForFixtures } from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

function createLpaServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient<Database>(url, serviceKey, {
    db: { schema: "lpa" },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function ensureCronDeliverableEmail(
  admin: ReturnType<typeof createLpaServiceClient>,
  userId: string,
): Promise<string> {
  const email = `trener-${crypto.randomUUID()}@cron.test`;
  const { error } = await admin.auth.admin.updateUserById(userId, { email });
  expect(error).toBeNull();
  return email;
}

describe("integration / M10 backlog 2026 digest", () => {
  it.skipIf(!hasLocalSupabase)("dedupes hourly reruns on the same Warsaw send day", async () => {
    const trainer = await createTrainerFixture();
    const admin = createLpaServiceClient();
    await ensureCronDeliverableEmail(admin, trainer.userId);

    const { error: trainerUpdate } = await admin
      .from("trainers")
      .update({ first_reporting_month: "2026-01-01" })
      .eq("id", trainer.userId);
    expect(trainerUpdate).toBeNull();

    const mailSender = { send: async () => ({ ok: true as const }) };
    const deps = {
      mailSender,
      watcher: createFakeWatcherPing(),
      siteUrl: "http://127.0.0.1:3000",
      technicalEmails: new Set<string>(),
    };

    const morning = warsawInstant(2027, 1, 1, 8, 15);
    const afternoon = warsawInstant(2027, 1, 1, 14, 0);

    const first = await runReminderPass(admin, { ...deps, now: morning });
    expect(first.mailAccepted).toBeGreaterThanOrEqual(1);

    const { data: row } = await admin
      .from("notification_sends")
      .select("dedupe_key, sent_at")
      .eq("trainer_id", trainer.userId)
      .eq("kind", "backlog_2026_digest")
      .maybeSingle();
    expect(row?.sent_at).not.toBeNull();
    expect(row?.dedupe_key).toBe(`backlog_2026_digest:${trainer.userId}:2027-01-01`);

    const second = await runReminderPass(admin, { ...deps, now: afternoon });
    expect(second.mailAttempted).toBeGreaterThanOrEqual(1);

    const { count } = await admin
      .from("notification_sends")
      .select("id", { count: "exact", head: true })
      .eq("trainer_id", trainer.userId)
      .eq("kind", "backlog_2026_digest");
    expect(count).toBe(1);

    const nextSendDay = warsawInstant(2027, 1, 4, 8, 30);
    const third = await runReminderPass(admin, { ...deps, now: nextSendDay });
    expect(third.mailAccepted).toBeGreaterThanOrEqual(1);

    const { count: afterNext } = await admin
      .from("notification_sends")
      .select("id", { count: "exact", head: true })
      .eq("trainer_id", trainer.userId)
      .eq("kind", "backlog_2026_digest");
    expect(afterNext).toBe(2);

    if (row?.dedupe_key) {
      await admin.from("notification_sends").delete().eq("trainer_id", trainer.userId);
    }
  });
});