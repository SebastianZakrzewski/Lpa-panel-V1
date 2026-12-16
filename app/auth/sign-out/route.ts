import { NextResponse } from "next/server";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveSiteUrl } from "@/lib/site-url";

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();

  const origin = new URL(request.url).origin;
  const siteUrl = resolveSiteUrl() || origin;
  return NextResponse.redirect(`${siteUrl}/login`);
}