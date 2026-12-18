"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";
import { deleteWorkshopAndDocument } from "@/features/report/repositories/workshops-repository";
import { revalidateTrainerSurfaces } from "@/lib/cache/revalidate-trainer-surfaces";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { z } from "zod";

const schema = z
  .object({
    workshopId: z.string().uuid(),
  })
  .strict();

export async function deleteWorkshopAction(
  raw: unknown,
): Promise<ActionResult<{ deleted: true }>> {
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

  const { data: workshop } = await supabase
    .from("workshops")
    .select("trainer_id, state, report_month")
    .eq("id", parsed.data.workshopId)
    .maybeSingle();

  if (!workshop || workshop.trainer_id !== user.id || workshop.state !== "draft") {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { data: report } = await supabase
    .from("monthly_reports")
    .select("status")
    .eq("trainer_id", user.id)
    .eq("month", workshop.report_month!)
    .maybeSingle();

  if (report?.status === "submitted") {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { data: deleted, error } = await deleteWorkshopAndDocument(
    supabase,
    parsed.data.workshopId,
  );
  if (error || !deleted?.id) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  revalidateTrainerSurfaces();
  return { ok: true, deleted: true };
}