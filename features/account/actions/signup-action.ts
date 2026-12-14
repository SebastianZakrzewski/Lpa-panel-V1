"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveSiteUrl } from "@/lib/site-url";
import { isTurnstileConfigured, isTurnstileDisabled } from "@/lib/turnstile/config";

import { signupSchema } from "./signup-schema";

export type SignupActionResult = ActionResult<{ view: "check-mail"; email: string }>;

function isAlreadyRegisteredError(error: { message?: string; code?: string }): boolean {
  const code = error.code?.toLowerCase() ?? "";
  const msg = error.message?.toLowerCase() ?? "";
  return (
    code === "user_already_exists" ||
    msg.includes("already registered") ||
    msg.includes("already been registered") ||
    msg.includes("already exists") ||
    msg.includes("user already")
  );
}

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

  if (!isTurnstileDisabled() && !isTurnstileConfigured()) {
    return {
      ok: false,
      fieldErrors: { captcha: "Potwierdź, że nie jesteś automatem." },
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user: sessionUser },
  } = await supabase.auth.getUser();
  if (sessionUser) {
    return { ok: false, formError: "Nie udało się wysłać linku." };
  }

  const siteUrl = resolveSiteUrl();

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

  const { data, error } = await supabase.auth.signUp({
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

  if (error) {
    if (isAlreadyRegisteredError(error)) {
      return { ok: true, view: "check-mail", email };
    }
    return { ok: false, formError: "Nie udało się wysłać linku." };
  }

  if (data.user?.identities?.length === 0) {
    return { ok: true, view: "check-mail", email };
  }

  return { ok: true, view: "check-mail", email };
}