"use server";

import { z } from "zod";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { NOT_FOUND_MESSAGE } from "@/features/facilities/domain/facility-messages";
import { archiveOwnFacility } from "@/features/facilities/repositories/facilities-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const schema = z.object({ facilityId: z.string().uuid() }).strict();

export async function archiveFacilityAction(
  raw: unknown,
): Promise<ActionResult<{ archived: true }>> {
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

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { updated, error } = await archiveOwnFacility(
    supabase,
    user.id,
    parsed.data.facilityId,
  );
  if (error || !updated) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  return { ok: true, archived: true };
}