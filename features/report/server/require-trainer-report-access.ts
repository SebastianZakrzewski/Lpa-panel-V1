import { notFound, redirect } from "next/navigation";

import { hasTrainerAccess } from "@/features/account/domain/app-role";
import {
  requireSessionUser,
  type SessionRoles,
} from "@/features/account/server/load-session-roles";
import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";

export type TrainerReportAuth =
  | { ok: true; session: SessionRoles }
  | { ok: false; reason: "anonymous" | "forbidden" };

export async function requireTrainerReportAccess(): Promise<TrainerReportAuth> {
  const auth = await requireSessionUser();
  if (!auth.ok) {
    return { ok: false, reason: "anonymous" };
  }
  if (!hasTrainerAccess(new Set(auth.session.roles))) {
    return { ok: false, reason: "forbidden" };
  }
  return { ok: true, session: auth.session };
}

export async function guardTrainerMonthsPage(): Promise<SessionRoles> {
  const auth = await requireTrainerReportAccess();
  if (!auth.ok) {
    if (auth.reason === "anonymous") {
      redirect("/login");
    }
    notFound();
  }
  return auth.session;
}

export function assertNotFoundMessage(): never {
  notFound();
}

export { NOT_FOUND_MESSAGE };