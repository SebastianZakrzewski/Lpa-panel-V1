"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { validateProfilePhoto } from "@/features/account/domain/profile-photo";
import { writeOwnTrainerAvatar } from "@/features/account/repositories/trainer-profile-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function uploadTrainerAvatarAction(
  formData: FormData,
): Promise<ActionResult<{ avatarUrl: string }>> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, formError: "Nie znaleziono." };
  }

  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, formError: "Wybierz zdjęcie." };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const checked = validateProfilePhoto({
    mimeType: file.type,
    sizeBytes: file.size,
    bytes,
  });
  if (!checked.ok) {
    return { ok: false, formError: checked.message };
  }

  try {
    const avatarUrl = await writeOwnTrainerAvatar(supabase, user.id, {
      bytes,
      contentType: checked.contentType,
    });
    return { ok: true, avatarUrl };
  } catch {
    return { ok: false, formError: "Nie udało się zapisać zdjęcia." };
  }
}
