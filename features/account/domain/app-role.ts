import type { Database } from "@/lib/supabase/database.types";

export type AppRole = Database["lpa"]["Enums"]["app_role"];

export function parseRoleSet(roles: { role: AppRole }[] | null | undefined): Set<AppRole> {
  return new Set((roles ?? []).map((row) => row.role));
}

export function hasTrainerAccess(roleSet: Set<AppRole>): boolean {
  return roleSet.has("trainer");
}

export function hasAdminAccess(roleSet: Set<AppRole>): boolean {
  return roleSet.has("admin");
}

export function showRoleSwitcher(roleSet: Set<AppRole>): boolean {
  return hasTrainerAccess(roleSet) && hasAdminAccess(roleSet);
}

export function showRoleSwitcherForList(roles: AppRole[]): boolean {
  return showRoleSwitcher(new Set(roles));
}