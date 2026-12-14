"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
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

  const validated = validateCompanyProfileInput(parsed.data);
  if (!validated.ok) {
    return { ok: false, fieldErrors: validated.fieldErrors };
  }

  const existing = await readOwnTrainerCompany(supabase, user.id);
  if (!existing) {
    return { ok: false, formError: "Nie znaleziono." };
  }

  const patch = validated.patch;
  try {
    await writeOwnTrainerCompany(supabase, user.id, {
      companyName:
        patch.companyName !== undefined
          ? patch.companyName
          : existing.companyName,
      companyTaxId:
        patch.companyTaxId !== undefined ? patch.companyTaxId : existing.companyTaxId,
      companyAddress:
        patch.companyAddress !== undefined
          ? patch.companyAddress
          : existing.companyAddress,
    });
  } catch {
    return { ok: false, formError: "Nie udało się zapisać." };
  }

  return { ok: true, redirectTo: "/months" };
}