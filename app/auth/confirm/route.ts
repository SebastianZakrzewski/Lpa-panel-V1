import { NextResponse } from "next/server";

import { sendOnboardingEmailsOnce } from "@/app/api/cron/notices/send-onboarding-emails-once";
import { scheduleAfterResponse } from "@/lib/server/schedule-after-response";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveSiteUrl } from "@/lib/site-url";

function isRecoveryFlow(requestUrl: URL): boolean {
  return (
    requestUrl.searchParams.get("flow") === "recovery" ||
    requestUrl.searchParams.get("type") === "recovery"
  );
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const siteUrl = resolveSiteUrl() || url.origin;
  const recovery = isRecoveryFlow(url);

  const errorCode = url.searchParams.get("error_code");
  if (errorCode === "otp_expired") {
    if (recovery) {
      return NextResponse.redirect(`${siteUrl}/reset-password?reason=otp_expired`);
    }
    return NextResponse.redirect(`${siteUrl}/login?reason=otp_expired`);
  }

  const code = url.searchParams.get("code");
  if (!code) {
    if (recovery) {
      return NextResponse.redirect(`${siteUrl}/reset-password?reason=otp_expired`);
    }
    return NextResponse.redirect(`${siteUrl}/login?reason=otp_expired`);
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    if (recovery) {
      return NextResponse.redirect(`${siteUrl}/reset-password?reason=otp_expired`);
    }
    return NextResponse.redirect(`${siteUrl}/login?reason=otp_expired`);
  }

  if (recovery) {
    return NextResponse.redirect(`${siteUrl}/reset-password`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    scheduleAfterResponse(() => sendOnboardingEmailsOnce(user.id));
  }

  return NextResponse.redirect(`${siteUrl}/company`);
}