import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database, "lpa">;

export async function fetchSubmittedMonthlyReportById(client: Client, reportId: string) {
  return client
    .from("monthly_reports")
    .select("*")
    .eq("id", reportId)
    .eq("status", "submitted")
    .maybeSingle();
}

export async function listSubmittedWorkshopsForReportMonth(
  client: Client,
  trainerId: string,
  reportMonth: string,
) {
  return client
    .from("workshops")
    .select(
      "id, facility_id, organizer, own_pricing, children, teaching_periods, delivery_date, delivery_end_date, frozen_amount_grosz",
    )
    .eq("trainer_id", trainerId)
    .eq("report_month", reportMonth);
}

export async function fetchWorkshopDocumentMeta(client: Client, workshopId: string) {
  return client
    .from("workshop_documents")
    .select("object_key, original_name")
    .eq("workshop_id", workshopId)
    .maybeSingle();
}

export type AdminGridReportRow = {
  trainerId: string;
  month: string;
  reportId: string;
  kind: "workshops" | "zero";
  status: "open" | "submitted";
};

export async function listReportsForTrainerMonth(
  client: Client,
  trainerId: string,
  month: string,
) {
  return client
    .from("monthly_reports")
    .select("id, kind, status")
    .eq("trainer_id", trainerId)
    .eq("month", month)
    .maybeSingle();
}

/** AD-85: workshop rows for admin grid — only when report is submitted. */
export async function countSubmittedWorkshopChildrenForReport(
  client: Client,
  trainerId: string,
  reportMonth: string,
) {
  const report = await listReportsForTrainerMonth(client, trainerId, reportMonth);
  if (report.error || !report.data || report.data.status !== "submitted") {
    return { children: null as number | null, feeGrosz: null as number | null, error: report.error };
  }
  const { data, error } = await listSubmittedWorkshopsForReportMonth(
    client,
    trainerId,
    reportMonth,
  );
  if (error) {
    return { children: null, feeGrosz: null, error };
  }
  const workshops = data ?? [];
  const children = workshops.reduce((sum, row) => sum + (row.children ?? 0), 0);
  const feeGrosz = workshops.reduce(
    (sum, row) => sum + (row.frozen_amount_grosz ?? 0),
    0,
  );
  return {
    children: workshops.length > 0 ? children : report.data.kind === "zero" ? 0 : null,
    feeGrosz: workshops.length > 0 ? feeGrosz : null,
    error: null,
  };
}