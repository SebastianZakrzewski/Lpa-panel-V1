"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";
import { createWorkshopSignedUploadUrl } from "@/features/report/repositories/workshop-storage";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { z } from "zod";

const schema = z
  .object({
    workshopId: z.string().uuid(),
  })
  .strict();

export type SignedUploadSuccess = {
  path: string;
  signedUrl: string;
};

export async function signedUploadUrlAction(
  raw: unknown,
): Promise<ActionResult<SignedUploadSuccess>> {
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

  const { data: workshop, error: workshopError } = await supabase
    .from("workshops")
    .select("id, trainer_id, report_month")
    .eq("id", parsed.data.workshopId)
    .maybeSingle();

  if (workshopError || !workshop || workshop.trainer_id !== user.id) {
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

  const objectId = crypto.randomUUID();
  const path = `${user.id}/${parsed.data.workshopId}/${objectId}`;

  const { data, error } = await createWorkshopSignedUploadUrl(supabase, path);

  if (error || !data) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  return {
    ok: true,
    path: data.path,
    signedUrl: data.signedUrl,
  };
}