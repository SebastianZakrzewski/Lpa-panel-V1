"use server";

import { reportIdSchema } from "@/features/admin/actions/admin-action-schema";
import { loadAdminSubmittedReport } from "@/features/admin/server/load-admin-submitted-report";
import { requireAdminAccess } from "@/features/admin/server/require-admin-access";

export async function loadAdminReportPreviewAction(raw: unknown) {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return { ok: false as const, reason: "not-found" as const };
  }

  const parsed = reportIdSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, reason: "not-found" as const };
  }

  const view = await loadAdminSubmittedReport(parsed.data.reportId);
  if (!view.ok) {
    return { ok: false as const, reason: view.reason === "not-found" ? "not-found" : "read-failed" };
  }

  return { ok: true as const, view };
}