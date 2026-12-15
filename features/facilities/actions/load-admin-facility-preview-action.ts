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
  | { ok: false; reason: "forbidden" | "not-found" | "read-failed" };

export async function loadAdminFacilityPreviewAction(
  facilityId: string,
): Promise<AdminFacilityPreviewResult> {
  const auth = await requireAdminFacilitiesAccess();
  if (!auth.ok) {
    if (auth.reason === "anonymous") {
      notFound();
    }
    return { ok: false, reason: "forbidden" };
  }

  const supabase = await createServerSupabaseClient();
  const { row, error } = await readAdminActiveFacilityById(supabase, facilityId);
  if (error) {
    return { ok: false, reason: "read-failed" };
  }
  if (!row) {
    return { ok: false, reason: "not-found" };
  }

  return {
    ok: true,
    form: mapFacilityRowToFormState(row.facility),
    companyName: row.companyName,
  };
}