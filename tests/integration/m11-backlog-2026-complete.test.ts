import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { countReportRevisionsForReport } from "@/app/api/cron/notices/repositories/cron-trainer-reporting-repository";
import { buildBacklog2026CompleteDedupeKey } from "@/app/api/cron/notices/send-backlog-2026-complete-mail";
import { callChooseZeroMonthlyReport } from "@/features/report/repositories/monthly-reports-repository";
import { callSubmitMonthlyReport } from "@/features/report/repositories/workshops-repository";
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

describe("integration / M11 backlog 2026 complete", () => {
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

  it.skipIf(!hasLocalSupabase)(
    "countReportRevisionsForReport is 1 after first submit; AD-50 idempotent re-submit adds no revision",
    async () => {
      const trainer = await createTrainerFixture();
      const admin = createLpaServiceClient();
      const month = "2026-09-01";

      const chosen = await callChooseZeroMonthlyReport(trainer.client, month);
      expect(chosen.error).toBeNull();
      const row = Array.isArray(chosen.data) ? chosen.data[0] : chosen.data;
      expect(row?.kind).toBe("zero");

      const submit = await callSubmitMonthlyReport(trainer.client, row!.id, row!.version, true);
      expect(submit.error).toBeNull();
      const submitted = Array.isArray(submit.data) ? submit.data[0] : submit.data;
      expect(submitted?.status).toBe("submitted");
      expect(submitted!.version).toBeGreaterThan(1);

      expect(await countReportRevisionsForReport(admin, row!.id)).toBe(1);

      const resubmit = await callSubmitMonthlyReport(
        trainer.client,
        row!.id,
        submitted!.version,
        true,
      );
      expect(resubmit.error).toBeNull();
      expect(await countReportRevisionsForReport(admin, row!.id)).toBe(1);
    },
  );
});