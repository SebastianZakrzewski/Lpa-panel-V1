import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database, "lpa">;

export type AdminTrainerListRow = {
  id: string;
  company_name: string | null;
  first_name: string;
  last_name: string;
  email: string | null;
  settlement_kind: string | null;
  created_at: string;
  first_reporting_month: string | null;
  final_reporting_month: string | null;
};

const ADMIN_TRAINER_LIST_SELECT =
  "id, company_name, first_name, last_name, email, settlement_kind, created_at, first_reporting_month, final_reporting_month";

export async function countAdminTrainers(client: Client) {
  return client
    .from("trainers")
    .select("id", { count: "exact", head: true });
}

export async function listAdminTrainersPage(
  client: Client,
  offset: number,
  limit: number,
) {
  return client
    .from("trainers")
    .select(ADMIN_TRAINER_LIST_SELECT)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + limit - 1);
}

export async function listAdminTrainersOrdered(client: Client) {
  return client
    .from("trainers")
    .select(ADMIN_TRAINER_LIST_SELECT)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });
}

export async function listMonthlyReportsForTrainers(
  client: Client,
  trainerIds: string[],
) {
  if (trainerIds.length === 0) {
    return { data: [], error: null };
  }
  return client
    .from("monthly_reports")
    .select("id, trainer_id, month, kind, status, submitted_at")
    .in("trainer_id", trainerIds);
}