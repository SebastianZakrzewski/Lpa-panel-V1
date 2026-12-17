"use server";

import { signedDownloadSchema } from "@/features/admin/actions/admin-action-schema";
import {
  createAdminSubmittedFileSignedUrl,
  ADMIN_SIGNED_DOWNLOAD_EXPIRES_SECONDS,
} from "@/features/admin/repositories/admin-workshop-storage";
import {
  fetchSubmittedMonthlyReportById,
  fetchWorkshopDocumentMeta,
} from "@/features/admin/repositories/admin-report-read-repository";
import { requireAdminAccess } from "@/features/admin/server/require-admin-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function adminSignedDownloadUrlAction(raw: unknown) {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  const parsed = signedDownloadSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, reason: "not-found" as const };
  }

  const supabase = await createServerSupabaseClient();
  const { data: report } = await fetchSubmittedMonthlyReportById(
    supabase,
    parsed.data.reportId,
  );
  if (!report || report.status !== "submitted") {
    return { ok: false as const, reason: "not-found" as const };
  }

  const { data: doc } = await fetchWorkshopDocumentMeta(supabase, parsed.data.workshopId);
  if (!doc?.object_key) {
    return { ok: false as const, reason: "not-found" as const };
  }

  const { data: signed, error } = await createAdminSubmittedFileSignedUrl(
    supabase,
    doc.object_key,
  );
  if (error || !signed?.signedUrl) {
    return { ok: false as const, reason: "read-failed" as const };
  }

  return {
    ok: true as const,
    signedUrl: signed.signedUrl,
    expiresIn: ADMIN_SIGNED_DOWNLOAD_EXPIRES_SECONDS,
  };
}