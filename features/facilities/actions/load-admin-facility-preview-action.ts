"use server";

import { notFound } from "next/navigation";

import { mapFacilityRowToFormState, readAdminActiveFacilityById } from "@/features/facilities/repositories/facilities-repository";
import { requireAdminFacilitiesAccess } from "@/features/facilities/server/require-admin-facilities-access";
import type { FacilityFormState } from "@/features/facilities/domain/facility-form-state";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AdminFacilityPreviewResult =
  | {
      ok: true;
      form: FacilityFormState;
      companyName: string | null;
    }
  | { ok: false; reason: "read-failed" };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function loadAdminFacilityPreviewAction(
  facilityId: string,
): Promise<AdminFacilityPreviewResult> {
  if (!UUID_RE.test(facilityId)) {
    notFound();
  }

  const auth = await requireAdminFacilitiesAccess();
  if (!auth.ok) {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  const { row, error } = await readAdminActiveFacilityById(supabase, facilityId);
  if (error) {
    return { ok: false, reason: "read-failed" };
  }
  if (!row) {
    notFound();
  }

  return {
    ok: true,
    form: mapFacilityRowToFormState(row.facility),
    companyName: row.companyName,
  };
}