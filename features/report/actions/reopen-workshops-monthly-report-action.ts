"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";
import {
  callSwitchMonthlyReportToWorkshops,
  fetchMonthlyReportForTrainerMonth,
} from "@/features/report/repositories/monthly-reports-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { z } from "zod";

const schema = z
  .object({
    reportId: z.string().uuid(),
    reportMonth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .strict();

export type ReopenWorkshopsSuccess = {
  reportId: string;
  reportVersion: number;
  kind: "workshops";
};

export async function reopenWorkshopsMonthlyReportAction(
  raw: unknown,
): Promise<ActionResult<ReopenWorkshopsSuccess>> {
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

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { data: monthReport } = await fetchMonthlyReportForTrainerMonth(
    supabase,
    user.id,
    parsed.data.reportMonth,
  );
  if (
    !monthReport ||
    monthReport.id !== parsed.data.reportId ||
    monthReport.kind !== "zero" ||
    monthReport.status !== "open"
  ) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { data, error } = await callSwitchMonthlyReportToWorkshops(
    supabase,
    parsed.data.reportId,
  );
  if (error) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || row.kind !== "workshops" || row.status !== "open") {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  return {
    ok: true,
    reportId: row.id,
    reportVersion: row.version,
    kind: "workshops",
  };
}