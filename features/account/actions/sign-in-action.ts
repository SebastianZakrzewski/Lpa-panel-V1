"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { z } from "zod";

const signInSchema = z.object({
  email: z.string().trim().min(1, "Uzupełnij e-mail."),
  password: z.string().min(1, "Uzupełnij hasło."),
});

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
  const credentialError = "E-mail lub hasło jest niepoprawne." as const;

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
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

  const { data: roles, error: rolesError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  if (rolesError) {
    return failAfterGrant();
  }

  const roleSet = new Set(roles?.map((r) => r.role) ?? []);
  if (roleSet.has("trainer")) {
    return { ok: true, redirectTo: "/months" };
  }
  if (roleSet.has("admin")) {
    return { ok: true, redirectTo: "/admin" };
  }
  return failAfterGrant();
}