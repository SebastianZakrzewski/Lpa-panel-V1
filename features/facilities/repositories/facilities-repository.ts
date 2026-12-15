import type { SupabaseClient } from "@supabase/supabase-js";

import type { NormalizedFacilityFields } from "@/features/facilities/domain/facility-profile";
import type { Database } from "@/lib/supabase/database.types";

export type FacilityRow = Database["lpa"]["Tables"]["facilities"]["Row"];

type FacilityClient = SupabaseClient<Database, "lpa">;

/** DB requires a non-whitespace name; UI treats this as empty (FR-08 incomplete save). */
export const FACILITY_EMPTY_NAME_DB_SENTINEL = "\u2060";

function displayNameFromDb(name: string): string {
  return name === FACILITY_EMPTY_NAME_DB_SENTINEL ? "" : name;
}

function toRowPatch(fields: NormalizedFacilityFields) {
  return {
    name: fields.name ?? FACILITY_EMPTY_NAME_DB_SENTINEL,
    kind: fields.kind!,
    city: fields.city,
    postal_code: fields.postalCode,
    address: fields.street,
    contact_person: fields.contactPerson,
    phone: fields.phone,
    email: fields.email,
    notes: fields.note,
  };
}

export async function listOwnActiveFacilities(
  supabase: FacilityClient,
  ownerTrainerId: string,
): Promise<{ rows: FacilityRow[]; error: unknown }> {
  const { data, error } = await supabase
    .from("facilities")
    .select("*")
    .eq("owner_trainer_id", ownerTrainerId)
    .is("archived_at", null)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  return { rows: data ?? [], error };
}

export async function readOwnFacilityById(
  supabase: FacilityClient,
  ownerTrainerId: string,
  facilityId: string,
): Promise<{ row: FacilityRow | null; error: unknown }> {
  const { data, error } = await supabase
    .from("facilities")
    .select("*")
    .eq("id", facilityId)
    .eq("owner_trainer_id", ownerTrainerId)
    .is("archived_at", null)
    .maybeSingle();

  return { row: data, error };
}

export async function insertFacilityForOwner(
  supabase: FacilityClient,
  ownerTrainerId: string,
  fields: NormalizedFacilityFields,
): Promise<{ row: FacilityRow | null; error: unknown }> {
  const patch = toRowPatch(fields);
  const { data, error } = await supabase
    .from("facilities")
    .insert({
      ...patch,
      owner_trainer_id: ownerTrainerId,
    })
    .select("*")
    .single();

  return { row: data, error };
}

export async function updateOwnFacility(
  supabase: FacilityClient,
  ownerTrainerId: string,
  facilityId: string,
  fields: NormalizedFacilityFields,
): Promise<{ row: FacilityRow | null; error: unknown }> {
  const patch = toRowPatch(fields);
  const { data, error } = await supabase
    .from("facilities")
    .update(patch)
    .eq("id", facilityId)
    .eq("owner_trainer_id", ownerTrainerId)
    .is("archived_at", null)
    .select("*")
    .maybeSingle();

  return { row: data, error };
}

export function mapFacilityRowToFormState(row: FacilityRow) {
  return {
    id: row.id,
    name: displayNameFromDb(row.name),
    kind: row.kind as "school" | "organization",
    city: row.city ?? "",
    postalCode: row.postal_code ?? "",
    street: row.address ?? "",
    contactPerson: row.contact_person ?? "",
    phone: row.phone ?? "",
    email: row.email ?? "",
    note: row.notes ?? "",
  };
}