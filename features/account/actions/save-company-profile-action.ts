"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import {
  validateCompanyProfileInput,
  validateTrainerProfileInput,
} from "@/features/account/domain/company-profile";
import { mapCompanyProfileSaveError } from "@/features/account/domain/map-company-profile-save-error";
import {
  readOwnTrainerCompany,
  writeOwnTrainerCompany,
} from "@/features/account/repositories/trainer-profile-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { companyProfileSchema } from "./profile-schema";

export async function saveCompanyProfileAction(
  raw: unknown,
): Promise<ActionResult<{ redirectTo: string }>> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, formError: "Nie znaleziono." };
  }

  const parsed = companyProfileSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, formError: "Nie udało się zapisać." };
  }

  const validated =
    typeof parsed.data.settlementKind === "string"
      ? validateTrainerProfileInput(parsed.data)
      : validateCompanyProfileInput(parsed.data);
  if (!validated.ok) {
    return { ok: false, fieldErrors: validated.fieldErrors };
  }

  let existing;
  try {
    existing = await readOwnTrainerCompany(supabase, user.id);
  } catch {
    return { ok: false, formError: "Nie udało się zapisać." };
  }
  if (!existing) {
    return { ok: false, formError: "Nie znaleziono." };
  }

  try {
    await writeOwnTrainerCompany(supabase, user.id, validated.patch);
  } catch (error) {
    const fieldErrors = mapCompanyProfileSaveError(error);
    if (fieldErrors) {
      return { ok: false, fieldErrors };
    }
    return { ok: false, formError: "Nie udało się zapisać." };
  }

  return { ok: true, redirectTo: "/months" };
}