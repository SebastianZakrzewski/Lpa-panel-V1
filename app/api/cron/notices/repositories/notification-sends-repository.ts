import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type LpaClient = SupabaseClient<Database, "lpa">;

/** Dedupe keys for rows still eligible for same-day cron retry. */
export async function listPendingDedupeKeys(client: LpaClient): Promise<Set<string>> {
  const { data, error } = await client
    .from("notification_sends")
    .select("dedupe_key, attempts")
    .is("sent_at", null)
    .lt("attempts", 3);
  if (error) {
    throw error;
  }
  return new Set((data ?? []).map((row) => row.dedupe_key));
}

/** @deprecated Use listPendingDedupeKeys */
export const listPendingSendKeys = listPendingDedupeKeys;

export async function isReportMonthSubmitted(
  client: LpaClient,
  trainerId: string,
  periodMonth: string,
): Promise<boolean> {
  const { data, error } = await client
    .from("monthly_reports")
    .select("status")
    .eq("trainer_id", trainerId)
    .eq("month", periodMonth)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data?.status === "submitted";
}