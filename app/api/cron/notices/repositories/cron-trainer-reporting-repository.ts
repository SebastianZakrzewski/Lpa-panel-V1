import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type LpaClient = SupabaseClient<Database, "lpa">;

export type TrainerReportingRow = {
  trainerId: string;
  firstReportingMonth: string | null;
  finalReportingMonth: string | null;
};

export async function listTrainerRoleUserIds(client: LpaClient): Promise<string[]> {
  const { data, error } = await client.from("user_roles").select("user_id").eq("role", "trainer");
  if (error) {
    throw error;
  }
  return [...new Set((data ?? []).map((row) => row.user_id))];
}

export async function readTrainerReportingWindow(
  client: LpaClient,
  trainerId: string,
): Promise<TrainerReportingRow | null> {
  const { data, error } = await client
    .from("trainers")
    .select("id, first_reporting_month, final_reporting_month")
    .eq("id", trainerId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }
  return {
    trainerId: data.id,
    firstReportingMonth: data.first_reporting_month,
    finalReportingMonth: data.final_reporting_month,
  };
}

export async function listMonthlyReportsForTrainer(
  client: LpaClient,
  trainerId: string,
): Promise<Array<{ month: string; submittedAt: Date | null }>> {
  const { data, error } = await client
    .from("monthly_reports")
    .select("month, submitted_at")
    .eq("trainer_id", trainerId);
  if (error) {
    throw error;
  }
  return (data ?? []).map((row) => ({
    month: row.month,
    submittedAt: row.submitted_at ? new Date(row.submitted_at) : null,
  }));
}

export async function readAppConfig(client: LpaClient): Promise<{
  reportingDeadlineDay: number;
  reportingStartMonth: string;
}> {
  const { data, error } = await client
    .from("app_config")
    .select("reporting_deadline_day, reporting_start_month")
    .eq("id", true)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return {
    reportingDeadlineDay: data?.reporting_deadline_day ?? 5,
    reportingStartMonth: data?.reporting_start_month ?? "2026-01-01",
  };
}