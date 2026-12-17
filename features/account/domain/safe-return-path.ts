import { isSafeRelativeReturnPath } from "@/lib/auth/is-safe-relative-return-path";

import { resolveRoleHomePath, type RoleHomePath } from "@/features/account/domain/role-home";
import type { AppRole } from "@/features/account/domain/app-role";

export { isSafeRelativeReturnPath };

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
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return fallback;
  }
}