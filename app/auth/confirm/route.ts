import { NextResponse } from "next/server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveSiteUrl } from "@/lib/site-url";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const siteUrl = resolveSiteUrl() || url.origin;

  const errorCode = url.searchParams.get("error_code");
  if (errorCode === "otp_expired") {
    return NextResponse.redirect(`${siteUrl}/login?reason=otp_expired`);
  }

  const code = url.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(`${siteUrl}/login?reason=otp_expired`);
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    if (error.message.toLowerCase().includes("expired")) {
      return NextResponse.redirect(`${siteUrl}/login?reason=otp_expired`);
    }
    return NextResponse.redirect(`${siteUrl}/login?reason=otp_expired`);
  }

  return NextResponse.redirect(`${siteUrl}/company`);
}