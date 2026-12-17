import { NextResponse } from "next/server";

import { isSameOriginBrowserRequest } from "@/lib/auth/is-same-origin-request";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveSiteUrl } from "@/lib/site-url";

export async function POST(request: Request) {
  if (!isSameOriginBrowserRequest(request)) {
    return new NextResponse(null, { status: 403 });
  }

  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();

  const origin = new URL(request.url).origin;
  const siteUrl = resolveSiteUrl() || origin;
  return NextResponse.redirect(`${siteUrl}/login`, 303);
}