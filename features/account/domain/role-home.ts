import type { AppRole } from "@/features/account/domain/app-role";
import { hasAdminAccess, hasTrainerAccess, parseRoleSet } from "@/features/account/domain/app-role";

export type RoleHomePath = "/pulpit" | "/admin";

/**
 * AD-22 / AD-24: role home from lpa.user_roles only (no JWT role claim, no cookie).
 */
export function resolveRoleHomePath(roles: { role: AppRole }[] | null | undefined): RoleHomePath | null {
  const roleSet = parseRoleSet(roles);
  if (hasTrainerAccess(roleSet)) {
    return "/pulpit";
  }
  if (hasAdminAccess(roleSet)) {
    return "/admin";
  }
  return null;
}