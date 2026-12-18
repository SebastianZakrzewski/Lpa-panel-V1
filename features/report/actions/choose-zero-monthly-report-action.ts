"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";
import { callChooseZeroMonthlyReport } from "@/features/report/repositories/monthly-reports-repository";
import { listWorkshopsForTrainerMonth } from "@/features/report/repositories/workshops-repository";
import { revalidateTrainerSurfaces } from "@/lib/cache/revalidate-trainer-surfaces";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { z } from "zod";

const schema = z
  .object({
    reportMonth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .strict();

export type ChooseZeroSuccess = {
  reportId: string;
  reportVersion: number;
  kind: "zero";
};

export async function chooseZeroMonthlyReportAction(
  raw: unknown,
): Promise<ActionResult<ChooseZeroSuccess>> {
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

  const { data: workshops } = await listWorkshopsForTrainerMonth(
    supabase,
    user.id,
    parsed.data.reportMonth,
  );
  if ((workshops ?? []).length > 0) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { data, error } = await callChooseZeroMonthlyReport(
    supabase,
    parsed.data.reportMonth,
  );
  if (error) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || row.kind !== "zero" || row.status !== "open") {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  revalidateTrainerSurfaces();
  return {
    ok: true,
    reportId: row.id,
    reportVersion: row.version,
    kind: "zero",
  };
}