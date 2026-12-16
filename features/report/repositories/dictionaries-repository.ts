import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database, "lpa">;

export type FundingSourceRow = {
  code: string;
  label: string;
  requires_description: boolean;
};

export async function listFundingSources(client: Client) {
  return client
    .from("funding_sources")
    .select("code, label, requires_description")
    .order("sort_order", { ascending: true });
}