import type { SupabaseClient } from "@supabase/supabase-js";

import type { NotificationKind } from "@/features/notices/domain/notification-kind";
import type { MailSender } from "@/lib/mail/mail-sender";
import type { Database } from "@/lib/supabase/database.types";

type LpaClient = SupabaseClient<Database, "lpa">;

export type SendClaimedNotificationInput = {
  client: LpaClient;
  dedupeKey: string;
  kind: NotificationKind;
  trainerId: string;
  recipientUserId: string;
  periodMonth: string | null;
  subjectKey: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  mailSender: MailSender;
  maxAttempts?: number;
  staleMinutes?: number;
};

export type SendClaimedNotificationResult = "sent" | "skipped" | "failed";

function sanitizeMailError(message: string | undefined, errorName: string | undefined): string {
  const raw = (message ?? errorName ?? "send_failed").slice(0, 500);
  return raw.replace(/\s+/g, " ").trim();
}

export async function sendClaimedNotification(
  input: SendClaimedNotificationInput,
): Promise<SendClaimedNotificationResult> {
  const { data: claimed, error: claimError } = await input.client.rpc("claim_notification_send", {
    p_dedupe_key: input.dedupeKey,
    p_kind: input.kind,
    p_trainer_id: input.trainerId,
    p_recipient_user_id: input.recipientUserId,
    p_period_month: input.periodMonth as string,
    p_subject_key: input.subjectKey,
    p_max_attempts: input.maxAttempts ?? 3,
    p_stale_minutes: input.staleMinutes ?? 10,
  });

  if (claimError) {
    const kind = claimError.name ?? "ClaimError";
    console.log(JSON.stringify({ notificationClaimFailed: kind }));
    return "failed";
  }

  if (!claimed) {
    return "skipped";
  }

  const result = await input.mailSender.send({
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    idempotencyKey: input.dedupeKey,
  });

  if (result.ok) {
    const { error: markError } = await input.client.rpc("mark_notification_send_sent", {
      p_dedupe_key: input.dedupeKey,
    });
    if (markError) {
      const kind = markError.name ?? "MarkSentError";
      console.log(JSON.stringify({ notificationMarkSentFailed: kind }));
    }
    return "sent";
  }

  const summary = sanitizeMailError(result.message, result.errorName);
  const { error: failError } = await input.client.rpc("record_notification_send_failure", {
    p_dedupe_key: input.dedupeKey,
    p_error: summary,
    p_retryable: result.retryable,
    p_max_attempts: input.maxAttempts ?? 3,
  });
  if (failError) {
    const kind = failError.name ?? "RecordFailureError";
    console.log(JSON.stringify({ notificationRecordFailureFailed: kind }));
  }
  return "failed";
}