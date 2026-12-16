"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import {
  INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE,
  NOT_FOUND_MESSAGE,
  STALE_VERSION_MESSAGE,
  SUBMIT_DECLARATION_REQUIRED_MESSAGE,
} from "@/features/report/domain/report-messages";
import { callSubmitMonthlyReport } from "@/features/report/repositories/workshops-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { submitReportSchema } from "./workshop-schema";

export type SubmitReportSuccess = {
  status: "submitted";
};

export function mapSubmitMonthlyReportRpcError(message: string): string {
  if (message.includes("stale_version")) {
    return STALE_VERSION_MESSAGE;
  }
  if (message.includes("declaration_required")) {
    return SUBMIT_DECLARATION_REQUIRED_MESSAGE;
  }
  if (message.includes("incomplete_workshop")) {
    return INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE;
  }
  return NOT_FOUND_MESSAGE;
}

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
    return { ok: false, formError: mapSubmitMonthlyReportRpcError(error.message) };
  }

  if (!data || (Array.isArray(data) && data.length === 0)) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (row.status !== "submitted") {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  return { ok: true, status: "submitted" };
}