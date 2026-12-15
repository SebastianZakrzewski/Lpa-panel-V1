"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { buildAuthRecoveryRedirectUrl } from "@/lib/site-url";
import { captureExceptionNoop } from "@/lib/sentry/client";

import { z } from "zod";

const RECOVERY_SENTENCE =
  "Jeśli konto istnieje, wysłaliśmy link do ustawienia hasła." as const;

const requestSchema = z.object({
  email: z.string().trim().min(1, "Uzupełnij e-mail."),
});

export async function requestPasswordRecoveryAction(
  raw: unknown,
): Promise<ActionResult<{ message: string }>> {
  const parsed = requestSchema.safeParse(raw);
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
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: buildAuthRecoveryRedirectUrl(),
  });

  if (error) {
    captureExceptionNoop({
      area: "password-recovery-request",
      code: error.code ?? "unknown",
      message: error.message,
    });
  }

  return { ok: true, message: RECOVERY_SENTENCE };
}