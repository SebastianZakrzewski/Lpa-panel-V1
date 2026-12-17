import { notFound, redirect } from "next/navigation";

import { hasAdminAccess } from "@/features/account/domain/app-role";
import {
  requireSessionUser,
  type SessionRoles,
} from "@/features/account/server/load-session-roles";

export type AdminFacilitiesAuth =
  | { ok: true; session: SessionRoles }
  | { ok: false; reason: "anonymous" | "forbidden" };

/**
 * AD-38: admin role is checked before any admin facility query.
 */
export async function requireAdminFacilitiesAccess(): Promise<AdminFacilitiesAuth> {
  const auth = await requireSessionUser();
  if (!auth.ok) {
    return { ok: false, reason: "anonymous" };
  }
  if (!hasAdminAccess(new Set(auth.session.roles))) {
    return { ok: false, reason: "forbidden" };
  }
  return { ok: true, session: auth.session };
}

export async function guardAdminFacilitiesPage(): Promise<SessionRoles> {
  const auth = await requireAdminFacilitiesAccess();
  if (auth.ok === false) {
    if (auth.reason === "anonymous") {
      redirect("/login");
    }
    notFound();
  }
  return auth.session;
}