import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

export type FacilityKindOption = {
  code: string;
  label: string;
  sortOrder: number;
};

export type VoivodeshipOption = {
  code: string;
  label: string;
  sortOrder: number;
};

export type CountyOption = {
  voivodeshipCode: string;
  code: string;
  label: string;
};

type DictClient = SupabaseClient<Database, "lpa">;

export async function listActiveFacilityKindOptions(
  supabase: DictClient,
): Promise<{ rows: FacilityKindOption[]; error: unknown }> {
  const { data, error } = await supabase
    .from("facility_kinds")
    .select("code, label, sort_order")
    .eq("active", true)
    .order("sort_order", { ascending: true });

  return {
    rows: (data ?? []).map((row) => ({
      code: row.code,
      label: row.label,
      sortOrder: row.sort_order,
    })),
    error,
  };
}

/** All kinds including legacy inactive rows (admin export labels, AD-100). */
export async function listFacilityKindOptionsForExport(
  supabase: DictClient,
): Promise<{ rows: FacilityKindOption[]; error: unknown }> {
  const { data, error } = await supabase
    .from("facility_kinds")
    .select("code, label, sort_order")
    .order("sort_order", { ascending: true });

  return {
    rows: (data ?? []).map((row) => ({
      code: row.code,
      label: row.label,
      sortOrder: row.sort_order,
    })),
    error,
  };
}

export async function listVoivodeshipOptions(
  supabase: DictClient,
): Promise<{ rows: VoivodeshipOption[]; error: unknown }> {
  const { data, error } = await supabase
    .from("voivodeships")
    .select("code, label, sort_order")
    .order("sort_order", { ascending: true });

  return {
    rows: (data ?? []).map((row) => ({
      code: row.code,
      label: row.label,
      sortOrder: row.sort_order,
    })),
    error,
  };
}

export async function listCountyOptions(
  supabase: DictClient,
): Promise<{ rows: CountyOption[]; error: unknown }> {
  const { data, error } = await supabase
    .from("counties")
    .select("voivodeship_code, code, label")
    .order("voivodeship_code", { ascending: true })
    .order("label", { ascending: true });

  return {
    rows: (data ?? []).map((row) => ({
      voivodeshipCode: row.voivodeship_code,
      code: row.code,
      label: row.label,
    })),
    error,
  };
}