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
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return {
      ok: false,
      formError: "E-mail lub hasło jest niepoprawne.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      ok: false,
      formError: "E-mail lub hasło jest niepoprawne.",
    };
  }

  const { data: roles, error: rolesError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  if (rolesError) {
    return {
      ok: false,
      formError: "E-mail lub hasło jest niepoprawne.",
    };
  }

  const roleSet = new Set(roles?.map((r) => r.role) ?? []);
  if (roleSet.has("trainer")) {
    return { ok: true, redirectTo: "/months" };
  }
  if (roleSet.has("admin")) {
    return { ok: true, redirectTo: "/admin" };
  }
  return {
    ok: false,
    formError: "E-mail lub hasło jest niepoprawne.",
  };
}