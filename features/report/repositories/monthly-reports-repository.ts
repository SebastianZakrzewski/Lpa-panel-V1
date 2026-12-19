import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database, "lpa">;

export async function fetchMonthlyReportForTrainerMonth(
  client: Client,
  trainerId: string,
  month: string,
) {
  return client
    .from("monthly_reports")
    .select("*")
    .eq("trainer_id", trainerId)
    .eq("month", month)
    .maybeSingle();
}

export async function insertOpenWorkshopsReport(
  client: Client,
  trainerId: string,
  month: string,
) {
  return client
    .from("monthly_reports")
    .insert({
      trainer_id: trainerId,
      month,
      kind: "workshops",
      status: "open",
    })
    .select("*")
    .single();
}

export async function callChooseZeroMonthlyReport(client: Client, month: string) {
  return client.rpc("choose_zero_monthly_report", { p_month: month });
}

export async function callSwitchMonthlyReportToWorkshops(client: Client, reportId: string) {
  return client.rpc("switch_monthly_report_to_workshops", { p_report_id: reportId });
}

export async function fetchTrainerCompanyName(client: Client, trainerId: string) {
  return client
    .from("trainers")
    .select("company_name, settlement_kind, first_name, last_name, email")
    .eq("id", trainerId)
    .maybeSingle();
}

export async function fetchTrainerFirstReportingMonth(client: Client, trainerId: string) {
  return client
    .from("trainers")
    .select("first_reporting_month")
    .eq("id", trainerId)
    .maybeSingle();
}

export async function fetchTrainerReportingWindow(client: Client, trainerId: string) {
  return client
    .from("trainers")
    .select("first_reporting_month, final_reporting_month")
    .eq("id", trainerId)
    .maybeSingle();
}