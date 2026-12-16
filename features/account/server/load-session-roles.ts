import { hasAdminAccess, hasTrainerAccess, type AppRole } from "@/features/account/domain/app-role";
import { trainerShellAccountFromUser } from "@/features/account/domain/trainer-shell-account";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type SessionRoles = {
  userId: string;
  roles: AppRole[];
  email: string;
  displayName: string;
  initials: string;
};

export async function requireSessionUser(): Promise<
  { ok: true; session: SessionRoles } | { ok: false }
> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false };
  }

  const { roles: roleRows, error } = await fetchUserRoles(supabase, user.id);
  if (error) {
    return { ok: false };
  }

  const account = trainerShellAccountFromUser(user);

  return {
    ok: true,
    session: {
      userId: user.id,
      roles: roleRows.map((row) => row.role),
      email: account.email,
      displayName: account.displayName,
      initials: account.initials,
    },
  };
}

export function trainerShellAllowed(roles: AppRole[]): boolean {
  return hasTrainerAccess(new Set(roles));
}

export function adminShellAllowed(roles: AppRole[]): boolean {
  return hasAdminAccess(new Set(roles));
}