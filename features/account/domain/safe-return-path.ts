import { isSafeRelativeReturnPath } from "@/lib/auth/is-safe-relative-return-path";

import {
  hasAdminAccess,
  hasTrainerAccess,
  parseRoleSet,
  type AppRole,
} from "@/features/account/domain/app-role";
import { resolveRoleHomePath, type RoleHomePath } from "@/features/account/domain/role-home";

export { isSafeRelativeReturnPath };

/** Trainer shell routes under `app/(trainer)/` (URL paths, not route groups). */
const TRAINER_SHELL_PREFIXES = [
  "/company",
  "/facilities",
  "/months",
  "/pulpit",
  "/reports",
  "/settlements",
] as const;

/** Admin shell routes under `app/(admin)/admin/`. */
const ADMIN_SHELL_PREFIXES = ["/admin"] as const;

function pathnameOnly(relativePath: string): string {
  const query = relativePath.indexOf("?");
  const hash = relativePath.indexOf("#");
  const end = Math.min(
    query === -1 ? relativePath.length : query,
    hash === -1 ? relativePath.length : hash,
  );
  return relativePath.slice(0, end);
}

function matchesShellPrefix(pathLower: string, prefix: string): boolean {
  return pathLower === prefix || pathLower.startsWith(`${prefix}/`);
}

function isTrainerShellPath(pathLower: string): boolean {
  return TRAINER_SHELL_PREFIXES.some((prefix) => matchesShellPrefix(pathLower, prefix));
}

function isAdminShellPath(pathLower: string): boolean {
  return ADMIN_SHELL_PREFIXES.some((prefix) => matchesShellPrefix(pathLower, prefix));
}

/** AD-72: return paths must stay on role shell prefixes (never /auth, /api, gate pages, etc.). */
export function isRoleAppropriateReturnPath(
  relativePath: string,
  roles: { role: AppRole }[] | null | undefined,
): boolean {
  const pathLower = pathnameOnly(relativePath).toLowerCase();
  const onTrainerShell = isTrainerShellPath(pathLower);
  const onAdminShell = isAdminShellPath(pathLower);

  if (!onTrainerShell && !onAdminShell) {
    return false;
  }

  const roleSet = parseRoleSet(roles);
  if (onAdminShell && !hasAdminAccess(roleSet)) {
    return false;
  }
  if (onTrainerShell && !hasTrainerAccess(roleSet)) {
    return false;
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