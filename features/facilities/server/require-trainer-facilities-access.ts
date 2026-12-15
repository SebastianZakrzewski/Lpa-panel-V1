import { notFound, redirect } from "next/navigation";

import { hasTrainerAccess } from "@/features/account/domain/app-role";
import {
  requireSessionUser,
  type SessionRoles,
} from "@/features/account/server/load-session-roles";

export type TrainerFacilitiesAuth =
  | { ok: true; session: SessionRoles }
  | { ok: false; reason: "anonymous" | "forbidden" };

/**
 * AD-38: trainer role is checked before any facility query.
 */
export async function requireTrainerFacilitiesAccess(): Promise<TrainerFacilitiesAuth> {
  const auth = await requireSessionUser();
  if (!auth.ok) {
    return { ok: false, reason: "anonymous" };
  }
  if (!hasTrainerAccess(new Set(auth.session.roles))) {
    return { ok: false, reason: "forbidden" };
  }
  return { ok: true, session: auth.session };
}

export async function guardTrainerFacilitiesPage(): Promise<SessionRoles> {
  const auth = await requireTrainerFacilitiesAccess();
  if (auth.ok === false) {
    if (auth.reason === "anonymous") {
      redirect("/login");
    }
    notFound();
  }
  return auth.session;
}