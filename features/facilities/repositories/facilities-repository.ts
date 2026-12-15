import type { SupabaseClient } from "@supabase/supabase-js";

import { ADMIN_FACILITY_PAGE_SIZE } from "@/features/facilities/domain/admin-facilities-paging";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import type { NormalizedFacilityFields } from "@/features/facilities/domain/facility-profile";
import type { Database } from "@/lib/supabase/database.types";

export type FacilityRow = Database["lpa"]["Tables"]["facilities"]["Row"];

/** List payload: display fields and chip only — no phone, email, notes, or contact person (AD-41). */
export type AdminFacilityListItem = {
  id: string;
  name: string;
  city: string | null;
  address: string | null;
  created_at: string;
  companyName: string | null;
  isIncomplete: boolean;
};

export type AdminFacilityRow = {
  facility: AdminFacilityListItem;
};

type FacilityClient = SupabaseClient<Database, "lpa">;

const ADMIN_LIST_SELECT =
  "id, name, city, address, kind, postal_code, phone, email, contact_person, notes, created_at, trainers!facilities_owner_trainer_id_fkey ( company_name )";

const ADMIN_PREVIEW_SELECT =
  "id, name, city, address, kind, postal_code, phone, email, contact_person, notes, created_at, owner_trainer_id, archived_at, updated_at, trainers!facilities_owner_trainer_id_fkey ( company_name )";

type FacilityListRowRaw = {
  id: string;
  name: string;
  city: string | null;
  address: string | null;
  kind: string;
  postal_code: string | null;
  phone: string | null;
  email: string | null;
  contact_person: string | null;
  notes: string | null;
  created_at: string;
  trainers: { company_name: string | null } | null;
};

type FacilityPreviewRowRaw = FacilityRow & {
  trainers: { company_name: string | null } | null;
};

/** Same chip verdict as trainer `FacilityList` (AD-39); list payload still omits PII fields (AD-41). */
export function computeAdminFacilityIsIncomplete(row: FacilityListRowRaw): boolean {
  const assessed = assessFacility({
    name: row.name,
    kind: row.kind,
    city: row.city ?? "",
    postalCode: row.postal_code ?? "",
    street: row.address ?? "",
    contactPerson: row.contact_person ?? "",
    phone: row.phone ?? "",
    email: row.email ?? "",
    note: row.notes ?? "",
  });
  return assessed.ok && !assessed.isComplete;
}

function mapAdminListRow(row: FacilityListRowRaw): AdminFacilityRow {
  return {
    facility: {
      id: row.id,
      name: row.name,
      city: row.city,
      address: row.address,
      created_at: row.created_at,
      companyName: row.trainers?.company_name ?? null,
      isIncomplete: computeAdminFacilityIsIncomplete(row),
    },
  };
}

function mapAdminPreviewRow(row: FacilityPreviewRowRaw): {
  facility: FacilityRow;
  companyName: string | null;
} {
  const { trainers, ...facility } = row;
  return {
    facility: facility as FacilityRow,
    companyName: trainers?.company_name ?? null,
  };
}

function toRowPatch(fields: NormalizedFacilityFields) {
  return {
    name: fields.name!,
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

export async function countActiveFacilities(
  supabase: FacilityClient,
): Promise<{ count: number; error: unknown }> {
  const { count, error } = await supabase
    .from("facilities")
    .select("id", { count: "exact", head: true })
    .is("archived_at", null);

  return { count: count ?? 0, error };
}

export async function listAdminActiveFacilitiesPage(
  supabase: FacilityClient,
  offset: number,
  limit: number = ADMIN_FACILITY_PAGE_SIZE,
): Promise<{ rows: AdminFacilityRow[]; error: unknown }> {
  const { data, error } = await supabase
    .from("facilities")
    .select(ADMIN_LIST_SELECT)
    .is("archived_at", null)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + limit - 1);

  return {
    rows: (data ?? []).map((row) => mapAdminListRow(row as FacilityListRowRaw)),
    error,
  };
}

export async function readAdminActiveFacilityById(
  supabase: FacilityClient,
  facilityId: string,
): Promise<{ row: { facility: FacilityRow; companyName: string | null } | null; error: unknown }> {
  const { data, error } = await supabase
    .from("facilities")
    .select(ADMIN_PREVIEW_SELECT)
    .eq("id", facilityId)
    .is("archived_at", null)
    .maybeSingle();

  if (error || !data) {
    return { row: null, error };
  }

  return { row: mapAdminPreviewRow(data as FacilityPreviewRowRaw), error: null };
}

export function mapFacilityRowToFormState(row: FacilityRow) {
  return {
    id: row.id,
    name: row.name,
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