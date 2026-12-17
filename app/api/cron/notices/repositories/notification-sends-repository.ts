import type { SupabaseClient } from "@supabase/supabase-js";

import type { NotificationKind } from "@/features/notices/domain/notification-kind";
import type { Database } from "@/lib/supabase/database.types";

type LpaClient = SupabaseClient<Database, "lpa">;

export type NotificationSendRow = {
  id: string;
  trainerId: string;
  kind: NotificationKind;
  periodMonth: string;
  sentAt: string | null;
};

export async function listPendingSendKeys(client: LpaClient): Promise<Set<string>> {
  const { data, error } = await client
    .from("notification_sends")
    .select("trainer_id, kind, period_month")
    .is("sent_at", null);
  if (error) {
    throw error;
  }
  const keys = new Set<string>();
  for (const row of data ?? []) {
    keys.add(`${row.trainer_id}:${row.kind}:${row.period_month}`);
  }
  return keys;
}

export async function claimNotificationSend(
  client: LpaClient,
  trainerId: string,
  kind: NotificationKind,
  periodMonth: string,
): Promise<NotificationSendRow> {
  const { error: insertError } = await client.from("notification_sends").insert({
    trainer_id: trainerId,
    kind,
    period_month: periodMonth,
    sent_at: null,
  });

  if (insertError && insertError.code !== "23505") {
    throw insertError;
  }

  const { data, error } = await client
    .from("notification_sends")
    .select("id, trainer_id, kind, period_month, sent_at")
    .eq("trainer_id", trainerId)
    .eq("kind", kind)
    .eq("period_month", periodMonth)
    .single();
  if (error || !data) {
    throw error ?? new Error("notification_sends row missing after claim");
  }
  return {
    id: data.id,
    trainerId: data.trainer_id,
    kind: data.kind as NotificationKind,
    periodMonth: data.period_month,
    sentAt: data.sent_at,
  };
}

export async function markNotificationSent(client: LpaClient, id: string): Promise<void> {
  const { error } = await client
    .from("notification_sends")
    .update({ sent_at: new Date().toISOString() })
    .eq("id", id)
    .is("sent_at", null);
  if (error) {
    throw error;
  }
}