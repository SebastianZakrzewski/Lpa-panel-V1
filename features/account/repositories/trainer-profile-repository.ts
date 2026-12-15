import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

export type TrainerCompanyRow = {
  companyName: string | null;
  companyTaxId: string | null;
  companyAddress: string | null;
};

type LpaClient = SupabaseClient<Database, "lpa">;

export async function readOwnTrainerCompany(
  client: LpaClient,
  userId: string,
): Promise<TrainerCompanyRow | null> {
  const { data, error } = await client
    .from("trainers")
    .select("company_name, company_tax_id, company_address")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }
  return {
    companyName: data.company_name,
    companyTaxId: data.company_tax_id,
    companyAddress: data.company_address,
  };
}

export async function writeOwnTrainerCompany(
  client: LpaClient,
  userId: string,
  patch: {
    companyName?: string | null;
    companyTaxId?: string | null;
    companyAddress?: string | null;
  },
): Promise<void> {
  const { data, error } = await client
    .from("trainers")
    .update({
      company_name: patch.companyName ?? null,
      company_tax_id: patch.companyTaxId ?? null,
      company_address: patch.companyAddress ?? null,
    })
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data) {
    throw new Error("trainer profile row was not updated");
  }
}