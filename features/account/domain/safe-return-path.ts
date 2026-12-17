import { isSafeRelativeReturnPath } from "@/lib/auth/is-safe-relative-return-path";

import {
  hasAdminAccess,
  hasTrainerAccess,
  parseRoleSet,
  type AppRole,
} from "@/features/account/domain/app-role";
import { resolveRoleHomePath, type RoleHomePath } from "@/features/account/domain/role-home";

export { isSafeRelativeReturnPath };

const TRAINER_AREA_PREFIXES = [
  "/company",
  "/months",
  "/reports",
  "/facilities",
  "/pulpit",
  "/settlements",
] as const;

const ADMIN_AREA_PREFIX = "/admin";

function pathnameOnly(relativePath: string): string {
  const query = relativePath.indexOf("?");
  const hash = relativePath.indexOf("#");
  const end = Math.min(
    query === -1 ? relativePath.length : query,
    hash === -1 ? relativePath.length : hash,
  );
  return relativePath.slice(0, end);
}

/** AD-72: trainers must not land on /admin; admin-only must not land on trainer shells. */
export function isRoleAppropriateReturnPath(
  relativePath: string,
  roles: { role: AppRole }[] | null | undefined,
): boolean {
  const roleSet = parseRoleSet(roles);
  const path = pathnameOnly(relativePath);
  const isAdminPath =
    path === ADMIN_AREA_PREFIX || path.startsWith(`${ADMIN_AREA_PREFIX}/`);
  const isTrainerPath = TRAINER_AREA_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );

  if (isAdminPath) {
    return hasAdminAccess(roleSet);
  }
  if (isTrainerPath) {
    return hasTrainerAccess(roleSet);
  }
  return true;
}

export function resolveSafeReturnPath(
  candidate: string | null | undefined,
  siteUrl: string,
  roles: { role: AppRole }[] | null | undefined,
): RoleHomePath | string {
  const fallback = resolveRoleHomePath(roles) ?? "/login";
  if (!isSafeRelativeReturnPath(candidate)) {
    return fallback;
  }
  try {
    const resolved = new URL(candidate, siteUrl);
    if (resolved.origin !== new URL(siteUrl).origin) {
      return fallback;
    }
    const normalized = `${resolved.pathname}${resolved.search}${resolved.hash}`;
    if (!isRoleAppropriateReturnPath(normalized, roles)) {
      return fallback;
    }
    return normalized;
  } catch {
    return fallback;
  }
}