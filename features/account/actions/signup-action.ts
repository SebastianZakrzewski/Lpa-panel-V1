"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isTurnstileDisabled } from "@/lib/turnstile/config";

import { signupSchema } from "./signup-schema";

export type SignupActionResult = ActionResult<{ view: "check-mail"; email: string }>;

export async function signupAction(raw: unknown): Promise<SignupActionResult> {
  const parsed = signupSchema.safeParse(raw);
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

  const { email, password, captchaToken } = parsed.data;
  if (isTurnstileDisabled() && captchaToken === "local-bypass") {
    // Local adapter: Auth captcha may be off; token still required by schema when widget skipped.
  }

  const supabase = await createServerSupabaseClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000";

  const options: {
    emailRedirectTo: string;
    data: Record<string, string>;
    captchaToken?: string;
  } = {
    emailRedirectTo: `${siteUrl}/auth/confirm`,
    data: {
      signup_source: "lpa_panel",
      app: "lpa",
    },
  };
  if (!isTurnstileDisabled()) {
    options.captchaToken = captchaToken;
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options,
  });

  if (error?.message.toLowerCase().includes("captcha")) {
    return {
      ok: false,
      fieldErrors: { captcha: "Potwierdź, że nie jesteś automatem." },
    };
  }

  if (error && error.message.toLowerCase().includes("rate")) {
    return { ok: false, formError: "Nie udało się wysłać linku." };
  }

  return { ok: true, view: "check-mail", email };
}