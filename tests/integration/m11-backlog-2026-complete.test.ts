import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { buildBacklog2026CompleteDedupeKey } from "@/app/api/cron/notices/send-backlog-2026-complete-mail";
import { sendClaimedNotification } from "@/lib/mail/notify";

import { createTrainerFixture, hasLocalSupabaseForFixtures } from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

function createLpaServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, serviceKey, {
    db: { schema: "lpa" },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

describe("integration / M11 backlog 2026 complete dedupe", () => {
  it.skipIf(!hasLocalSupabase)("second claim for same trainer is skipped", async () => {
    const trainer = await createTrainerFixture();
    const admin = createLpaServiceClient();
    const dedupeKey = buildBacklog2026CompleteDedupeKey(trainer.userId);

    const first = await sendClaimedNotification({
      client: admin,
      dedupeKey,
      kind: "backlog_2026_complete",
      trainerId: trainer.userId,
      recipientUserId: trainer.userId,
      periodMonth: "2026-12-01",
      subjectKey: "backlog_2026_complete",
      to: trainer.email,
      subject: "test",
      html: "<p>x</p>",
      text: "x",
      mailSender: { send: async () => ({ ok: true as const }) },
    });
    expect(first).toBe("sent");

    const second = await sendClaimedNotification({
      client: admin,
      dedupeKey,
      kind: "backlog_2026_complete",
      trainerId: trainer.userId,
      recipientUserId: trainer.userId,
      periodMonth: "2026-12-01",
      subjectKey: "backlog_2026_complete",
      to: trainer.email,
      subject: "test",
      html: "<p>x</p>",
      text: "x",
      mailSender: { send: async () => ({ ok: true as const }) },
    });
    expect(second).toBe("skipped");

    await admin.from("notification_sends").delete().eq("dedupe_key", dedupeKey);
  });
});