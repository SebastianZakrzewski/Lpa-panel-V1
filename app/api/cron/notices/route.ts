import { NextResponse } from "next/server";

import { createServiceSupabaseClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

/** E05 hourly production cron (stub until E05). Service client import is allowed only here. */
export async function GET() {
  if (process.env.NODE_ENV !== "production") {
    return NextResponse.json({ ok: false, reason: "cron disabled outside production" }, { status: 404 });
  }

  // Touch the client so the import restriction stays honest; no sends in the harness.
  void createServiceSupabaseClient();

  return NextResponse.json({ ok: true, job: "notices" });
}