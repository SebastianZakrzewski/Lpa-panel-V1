import { Readable, type Readable as ReadableStream } from "node:stream";

import { hasAdminAccess } from "@/features/account/domain/app-role";
import { requireSessionUser } from "@/features/account/server/load-session-roles";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const EXPORT_CACHE_CONTROL = "no-store";

export function emptyExportResponse(status: number): Response {
  return new Response(null, {
    status,
    headers: { "Cache-Control": EXPORT_CACHE_CONTROL },
  });
}

export function streamExportResponse(stream: ReadableStream, filename: string): Response {
  return new Response(Readable.toWeb(stream) as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": EXPORT_CACHE_CONTROL,
    },
  });
}

export async function resolveAdminExportActor(): Promise<
  { ok: true; actorId: string } | { ok: false; reason: "anonymous" | "forbidden" }
> {
  const auth = await requireSessionUser();
  if (!auth.ok) {
    return { ok: false, reason: "anonymous" };
  }
  if (!hasAdminAccess(new Set(auth.session.roles))) {
    return { ok: false, reason: "forbidden" };
  }
  return { ok: true, actorId: auth.session.userId };
}

export async function loadExportAppConfig() {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("app_config")
    .select("reporting_deadline_day, reporting_start_month")
    .eq("id", true)
    .maybeSingle();
  if (error) {
    return { ok: false as const };
  }
  return {
    ok: true as const,
    supabase,
    deadlineDay: data?.reporting_deadline_day ?? 5,
    reportingStartMonth: data?.reporting_start_month ?? "2026-01-01",
  };
}