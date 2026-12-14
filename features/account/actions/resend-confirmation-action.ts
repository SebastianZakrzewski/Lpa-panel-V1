"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { buildAuthConfirmRedirectUrl } from "@/lib/site-url";

export type ResendConfirmationResult = ActionResult<{ view: "check-mail"; email: string }>;

export async function resendConfirmationAction(
  raw: unknown,
): Promise<ResendConfirmationResult> {
  if (typeof raw !== "string") {
    return { ok: false, formError: "Nie udało się wysłać linku." };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, fieldErrors: { email: "Uzupełnij e-mail." } };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user: sessionUser },
  } = await supabase.auth.getUser();
  if (sessionUser) {
    return { ok: true, view: "check-mail", email: trimmed };
  }

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: trimmed,
    options: {
      emailRedirectTo: buildAuthConfirmRedirectUrl(),
    },
  });

  if (error) {
    return { ok: false, formError: "Nie udało się wysłać linku." };
  }

  return { ok: true, view: "check-mail", email: trimmed };
}