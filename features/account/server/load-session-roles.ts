import { cache } from "react";

import { hasAdminAccess, hasTrainerAccess, type AppRole } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { readCachedTrainerMenuIdentity } from "@/features/account/server/cached-trainer-menu-identity";
import { getRequestServerSupabaseClient } from "@/lib/supabase/request-client";

export type SessionRoles = {
  userId: string;
  email: string;
  roles: AppRole[];
};

export const requireSessionUser = cache(async function requireSessionUser(): Promise<
  { ok: true; session: SessionRoles } | { ok: false }
> {
  const supabase = await getRequestServerSupabaseClient();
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

  return {
    ok: true,
    session: {
      userId: user.id,
      email: user.email ?? "",
      roles: roleRows.map((row) => row.role),
    },
  };
});

export function trainerShellAllowed(roles: AppRole[]): boolean {
  return hasTrainerAccess(new Set(roles));
}

export function adminShellAllowed(roles: AppRole[]): boolean {
  return hasAdminAccess(new Set(roles));
}

export type TrainerShellMenuIdentity = Awaited<ReturnType<typeof readCachedTrainerMenuIdentity>>;

/** Trainer layout session: parallel roles + menu identity after `getUser()`. */
export const requireTrainerShellSession = cache(async function requireTrainerShellSession(): Promise<
  { ok: true; session: SessionRoles; identity: TrainerShellMenuIdentity } | { ok: false }
> {
  const supabase = await getRequestServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false };
  }

  const [rolesResult, identity] = await Promise.all([
    fetchUserRoles(supabase, user.id),
    readCachedTrainerMenuIdentity(user.id),
  ]);

  if (rolesResult.error) {
    return { ok: false };
  }

  return {
    ok: true,
    session: {
      userId: user.id,
      email: user.email ?? "",
      roles: rolesResult.roles.map((row) => row.role),
    },
    identity,
  };
});