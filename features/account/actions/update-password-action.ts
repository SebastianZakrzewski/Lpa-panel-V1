"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { newPasswordSchema } from "@/features/account/domain/new-password-schema";
import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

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
    return { ok: false, formError: "Sesja wygasła. Poproś o nowy link." };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    const short = parsed.data.password.length < 8;
    if (short) {
      return {
        ok: false,
        fieldErrors: { password: "Hasło musi mieć co najmniej 8 znaków." },
      };
    }
    return { ok: false, formError: "Nie udało się zapisać hasła." };
  }

  const { roles, error: rolesError } = await fetchUserRoles(supabase, user.id);
  if (rolesError) {
    return { ok: false, formError: "Nie udało się zapisać hasła." };
  }

  const home = resolveRoleHomePath(roles);
  if (!home) {
    await supabase.auth.signOut();
    return { ok: false, formError: "Nie udało się zapisać hasła." };
  }

  return { ok: true, redirectTo: home };
}