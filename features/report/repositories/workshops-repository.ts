import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database, "lpa">;

export type WorkshopRow = Database["lpa"]["Tables"]["workshops"]["Row"];

export async function fetchWorkshopForTrainer(
  client: Client,
  trainerId: string,
  workshopId: string,
) {
  return client
    .from("workshops")
    .select("id, report_month, version, trainer_id")
    .eq("trainer_id", trainerId)
    .eq("id", workshopId)
    .maybeSingle();
}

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

export async function listWorkshopsForTrainer(client: Client, trainerId: string) {
  return client
    .from("workshops")
    .select(
      "id, report_month, delivery_date, delivery_end_date, facility_id, children, created_at, organizer, own_pricing, facilities(name), workshop_documents(workshop_id)",
    )
    .eq("trainer_id", trainerId)
    .order("report_month", { ascending: false })
    .order("created_at", { ascending: true });
}

export async function listWorkshopsForTrainerPulpit(client: Client, trainerId: string) {
  return client
    .from("workshops")
    .select(
      "id, report_month, delivery_date, delivery_end_date, facility_id, children, created_at, organizer, own_pricing, teaching_periods, funding_source_code, funding_description, group_count, classes, age_from, age_to, course_text, facilities(name, kind, city, postal_code, voivodeship_code, archived_at)",
    )
    .eq("trainer_id", trainerId)
    .order("report_month", { ascending: false })
    .order("created_at", { ascending: true });
}

type WorkshopInsert = Database["lpa"]["Tables"]["workshops"]["Insert"];
/** DB trigger can set report_month from delivery_date; Supabase Insert type still requires the column. */
type WorkshopInsertRow = Omit<WorkshopInsert, "report_month"> & { report_month?: string };

export async function insertWorkshop(client: Client, row: WorkshopInsertRow) {
  return client.from("workshops").insert(row as WorkshopInsert).select("*").single();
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
  return client.from("workshops").delete().eq("id", workshopId).select("id").maybeSingle();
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
  declared: boolean,
) {
  return client.rpc("submit_monthly_report", {
    p_report_id: reportId,
    p_version: version,
    p_declared: declared,
  });
}

export async function callReplaceWorkshopDocument(
  client: Client,
  input: {
    workshopId: string;
    objectKey: string;
    mimeType: string;
    sizeBytes: number;
    originalName: string;
  },
) {
  return client.rpc("replace_workshop_document", {
    p_workshop_id: input.workshopId,
    p_object_key: input.objectKey,
    p_mime_type: input.mimeType,
    p_size_bytes: input.sizeBytes,
    p_original_name: input.originalName,
  });
}