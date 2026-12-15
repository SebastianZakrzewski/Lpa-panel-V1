import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database, "lpa">;

export type WorkshopRow = Database["lpa"]["Tables"]["workshops"]["Row"];

export async function listWorkshopsForTrainerMonth(
  client: Client,
  trainerId: string,
  reportMonth: string,
) {
  return client
    .from("workshops")
    .select("*")
    .eq("trainer_id", trainerId)
    .eq("report_month", reportMonth)
    .order("created_at", { ascending: true });
}

export async function insertWorkshop(client: Client, row: Database["lpa"]["Tables"]["workshops"]["Insert"]) {
  return client.from("workshops").insert(row).select("*").single();
}

export async function updateWorkshopIfVersion(
  client: Client,
  workshopId: string,
  expectedVersion: number,
  patch: Database["lpa"]["Tables"]["workshops"]["Update"],
) {
  return client
    .from("workshops")
    .update(patch)
    .eq("id", workshopId)
    .eq("version", expectedVersion)
    .select("*")
    .maybeSingle();
}

export async function deleteWorkshopAndDocument(client: Client, workshopId: string) {
  await client.from("workshop_documents").delete().eq("workshop_id", workshopId);
  return client.from("workshops").delete().eq("id", workshopId);
}

export async function fetchWorkshopDocument(client: Client, workshopId: string) {
  return client.from("workshop_documents").select("*").eq("workshop_id", workshopId).maybeSingle();
}

export async function deleteWorkshopDocument(client: Client, workshopId: string) {
  return client.from("workshop_documents").delete().eq("workshop_id", workshopId);
}

export async function callLicenceAmount(client: Client, workshopId: string) {
  return client.rpc("licence_amount", { p_workshop_id: workshopId });
}

export async function callSubmitMonthlyReport(
  client: Client,
  reportId: string,
  version: number,
) {
  return client.rpc("submit_monthly_report", {
    p_report_id: reportId,
    p_version: version,
  });
}