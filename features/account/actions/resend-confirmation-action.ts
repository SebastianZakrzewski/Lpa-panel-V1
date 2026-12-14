"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type ResendConfirmationResult = ActionResult<{ view: "check-mail"; email: string }>;

export async function resendConfirmationAction(
  email: string,
): Promise<ResendConfirmationResult> {
  const trimmed = email.trim();
  if (!trimmed) {
    return { ok: false, fieldErrors: { email: "Uzupełnij e-mail." } };
  }

  const supabase = await createServerSupabaseClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000";

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: trimmed,
    options: {
      emailRedirectTo: `${siteUrl}/auth/confirm`,
    },
  });

  if (error) {
    return { ok: false, formError: "Nie udało się wysłać linku." };
  }

  return { ok: true, view: "check-mail", email: trimmed };
}