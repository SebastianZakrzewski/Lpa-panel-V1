import { resolveRoleHomePath, type RoleHomePath } from "@/features/account/domain/role-home";
import type { AppRole } from "@/features/account/domain/app-role";

const UNSAFE_SEGMENT = /\/\/|\/\\|[\s%]|^https?:|^\/\/|\\\\/i;

/**
 * E05 seam / AD-36: same-origin relative return path only. Otherwise role home.
 */
export function isSafeRelativeReturnPath(candidate: string | null | undefined): candidate is string {
  if (candidate === null || candidate === undefined) {
    return false;
  }
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return false;
  }
  if (UNSAFE_SEGMENT.test(trimmed)) {
    return false;
  }
  try {
    const decoded = decodeURIComponent(trimmed);
    if (decoded !== trimmed && UNSAFE_SEGMENT.test(decoded)) {
      return false;
    }
    if (decoded.includes("://") || decoded.startsWith("//")) {
      return false;
    }
  } catch {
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
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return fallback;
  }
}