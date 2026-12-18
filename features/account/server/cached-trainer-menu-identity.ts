import { cache } from "react";

import { readTrainerMenuIdentity } from "@/features/account/repositories/trainer-profile-repository";
import { getRequestServerSupabaseClient } from "@/lib/supabase/request-client";

export const readCachedTrainerMenuIdentity = cache(async (userId: string) => {
  const supabase = await getRequestServerSupabaseClient();
  return readTrainerMenuIdentity(supabase, userId);
});