import { notFound, redirect } from "next/navigation";

import { hasAdminAccess } from "@/features/account/domain/app-role";
import {
  requireSessionUser,
  type SessionRoles,
} from "@/features/account/server/load-session-roles";

export type AdminRouteAuth =
  | { ok: true; session: SessionRoles }
  | { ok: false; reason: "anonymous" | "forbidden" };

export async function requireAdminAccess(): Promise<AdminRouteAuth> {
  const auth = await requireSessionUser();
  if (!auth.ok) {
    return { ok: false, reason: "anonymous" };
  }
  if (!hasAdminAccess(new Set(auth.session.roles))) {
    return { ok: false, reason: "forbidden" };
  }
  return { ok: true, session: auth.session };
}

export async function guardAdminRoute(): Promise<SessionRoles> {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    if (auth.reason === "anonymous") {
      redirect("/login");
    }
    notFound();
  }
  return auth.session;
}