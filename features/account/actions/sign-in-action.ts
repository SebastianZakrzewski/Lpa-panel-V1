"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { resolveSafeReturnPath } from "@/features/account/domain/safe-return-path";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveSiteUrl } from "@/lib/site-url";

import { z } from "zod";

const credentialError = "E-mail lub hasło jest niepoprawne." as const;

const signInSchema = z
  .object({
    email: z.string().trim().min(1, "Uzupełnij e-mail."),
    password: z.string().min(1, "Uzupełnij hasło."),
    returnPath: z.string().optional(),
  })
  .strict();

export async function signInAction(
  raw: unknown,
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = signInSchema.safeParse(raw);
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

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    return {
      ok: false,
      formError: credentialError,
    };
  }

  const failAfterGrant = async () => {
    await supabase.auth.signOut();
    return { ok: false as const, formError: credentialError };
  };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return failAfterGrant();
  }

  const { roles, error: rolesError } = await fetchUserRoles(supabase, user.id);

  if (rolesError) {
    return failAfterGrant();
  }

  const home = resolveRoleHomePath(roles);
  if (!home) {
    return failAfterGrant();
  }

  const redirectTo = resolveSafeReturnPath(
    parsed.data.returnPath,
    resolveSiteUrl(),
    roles,
  );

  return { ok: true, redirectTo };
}