import type { AppRole } from "@/features/account/domain/app-role";
import type { createServerSupabaseClient } from "@/lib/supabase/server";

type ServerClient = Awaited<ReturnType<typeof createServerSupabaseClient>>;

export async function fetchUserRoles(
  supabase: ServerClient,
  userId: string,
): Promise<{ roles: { role: AppRole }[]; error: unknown }> {
  const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  return { roles: data ?? [], error };
}