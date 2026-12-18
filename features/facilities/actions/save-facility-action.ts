"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import {
  assertActiveLaunchKindRequired,
  assertNamePresentForSave,
  assessFacility,
  type FacilityGapLabel,
} from "@/features/facilities/domain/facility-profile";
import { FACILITY_SAVE_FAILED, NOT_FOUND_MESSAGE } from "@/features/facilities/domain/facility-messages";
import {
  insertFacilityForOwner,
  updateOwnFacility,
} from "@/features/facilities/repositories/facilities-repository";
import { revalidateTrainerSurfaces } from "@/lib/cache/revalidate-trainer-surfaces";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { saveFacilitySchema } from "./facility-schema";
import { stripUntrustedFacilitySaveKeys } from "./strip-facility-save-input";

export type SaveFacilitySuccess = {
  facilityId: string;
  isComplete: boolean;
  missingRequired: FacilityGapLabel[];
};

export async function saveFacilityAction(
  raw: unknown,
): Promise<ActionResult<SaveFacilitySuccess>> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { roles: roleRows, error: rolesError } = await fetchUserRoles(supabase, user.id);
  if (rolesError || !hasTrainerAccess(new Set(roleRows.map((row) => row.role)))) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const parsed = saveFacilitySchema.safeParse(stripUntrustedFacilitySaveKeys(raw));
  if (!parsed.success) {
    return { ok: false, formError: FACILITY_SAVE_FAILED };
  }

  const assessment = assessFacility(parsed.data);
  if (!assessment.ok) {
    return { ok: false, fieldErrors: assessment.fieldErrors };
  }

  const nameCheck = assertNamePresentForSave(assessment.fields.name);
  if (!nameCheck.ok) {
    return { ok: false, fieldErrors: nameCheck.fieldErrors };
  }

  const isInsert = !parsed.data.id;

  const kindCheck = assertActiveLaunchKindRequired(assessment.fields.kind);
  if (!kindCheck.ok) {
    return { ok: false, fieldErrors: kindCheck.fieldErrors };
  }

  try {
    if (isInsert) {
      const { row, error } = await insertFacilityForOwner(
        supabase,
        user.id,
        assessment.fields,
      );
      if (error || !row) {
        return { ok: false, formError: FACILITY_SAVE_FAILED };
      }
      revalidateTrainerSurfaces();
      return {
        ok: true,
        facilityId: row.id,
        isComplete: assessment.isComplete,
        missingRequired: assessment.missingRequired,
      };
    }

    const facilityId = parsed.data.id!;
    const { row, error } = await updateOwnFacility(
      supabase,
      user.id,
      facilityId,
      assessment.fields,
    );
    if (error) {
      return { ok: false, formError: FACILITY_SAVE_FAILED };
    }
    if (!row) {
      return { ok: false, formError: NOT_FOUND_MESSAGE };
    }

    revalidateTrainerSurfaces();
    return {
      ok: true,
      facilityId: row.id,
      isComplete: assessment.isComplete,
      missingRequired: assessment.missingRequired,
    };
  } catch {
    return { ok: false, formError: FACILITY_SAVE_FAILED };
  }
}