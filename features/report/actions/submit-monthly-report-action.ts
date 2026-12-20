"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";
import { mapSubmitMonthlyReportRpcError } from "@/features/report/domain/submit-monthly-report-errors";
import { sendReportSubmittedMail } from "@/app/api/cron/notices/send-report-submitted-mail";
import { callSubmitMonthlyReport } from "@/features/report/repositories/workshops-repository";
import { revalidateTrainerSurfaces } from "@/lib/cache/revalidate-trainer-surfaces";
import { scheduleAfterResponse } from "@/lib/server/schedule-after-response";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { submitReportSchema } from "./workshop-schema";

export type SubmitReportSuccess = {
  status: "submitted";
};

export async function submitMonthlyReportAction(
  raw: unknown,
): Promise<ActionResult<SubmitReportSuccess>> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { roles: roleRows, error: rolesError } = await fetchUserRoles(supabase, user.id);
  if (rolesError || !hasTrainerAccess(new Set(roleRows.map((row) => row.role)))) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const parsed = submitReportSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { data, error } = await callSubmitMonthlyReport(
    supabase,
    parsed.data.reportId,
    parsed.data.version,
    parsed.data.declared,
  );

  if (error) {
    const mapped = mapSubmitMonthlyReportRpcError(error);
    if (mapped.isUnexpected) {
      console.error({
        action: "submitMonthlyReportAction",
        reportId: parsed.data.reportId,
        code: error.code ?? null,
        message: error.message,
        details: error.details ?? null,
        hint: error.hint ?? null,
      });
    }
    return { ok: false, formError: mapped.formError };
  }

  if (!data || (Array.isArray(data) && data.length === 0)) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (row.status !== "submitted") {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  if (row.submitted_at) {
    scheduleAfterResponse(() =>
      sendReportSubmittedMail({
        id: row.id,
        trainerId: row.trainer_id,
        kind: row.kind,
        month: row.month,
        version: row.version,
        submittedAt: row.submitted_at,
      }),
    );
  }

  revalidateTrainerSurfaces();
  return { ok: true, status: "submitted" };
}