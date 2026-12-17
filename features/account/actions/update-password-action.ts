"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { newPasswordSchema } from "@/features/account/domain/new-password-schema";
import { hasRecoveryAuthenticationMethod } from "@/features/account/domain/recovery-session";
import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const GENERIC_SAVE_ERROR = "Nie udało się zapisać hasła." as const;
const SESSION_EXPIRED = "Sesja wygasła. Poproś o nowy link." as const;

export async function updatePasswordAction(
  raw: unknown,
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = newPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "form";
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { ok: false, fieldErrors };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, formError: SESSION_EXPIRED };
  }

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims) {
    return { ok: false, formError: SESSION_EXPIRED };
  }
  if (!hasRecoveryAuthenticationMethod(claimsData.claims)) {
    return { ok: false, formError: GENERIC_SAVE_ERROR };
  }

  const { roles, error: rolesError } = await fetchUserRoles(supabase, user.id);
  if (rolesError) {
    return { ok: false, formError: GENERIC_SAVE_ERROR };
  }

  const home = resolveRoleHomePath(roles);
  if (!home) {
    await supabase.auth.signOut();
    return { ok: false, formError: GENERIC_SAVE_ERROR };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return { ok: false, formError: GENERIC_SAVE_ERROR };
  }

  return { ok: true, redirectTo: home };
}