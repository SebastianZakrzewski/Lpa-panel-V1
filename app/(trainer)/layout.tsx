import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { CompanyLeaveProvider } from "@/features/account/components/company-leave-context";
import { TrainerShell } from "@/features/account/components/trainer-shell";
import { trainerShellAccountFromProfile } from "@/features/account/domain/trainer-shell-account";
import { readTrainerMenuIdentity } from "@/features/account/repositories/trainer-profile-repository";
import {
  adminShellAllowed,
  requireSessionUser,
  trainerShellAllowed,
} from "@/features/account/server/load-session-roles";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function TrainerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireSessionUser();
  if (!auth.ok) {
    redirect("/login");
  }

  const pathname = (await headers()).get("x-pathname") ?? "";
  const isFacilitiesRoute = pathname.startsWith("/facilities");
  const isAdminForbiddenTrainerSurface =
    isFacilitiesRoute || pathname === "/settlements";
  const isTrainerHubRoute =
    pathname === "/pulpit" ||
    pathname === "/months" ||
    pathname === "/reports" ||
    pathname === "/settlements";

  if (!trainerShellAllowed(auth.session.roles)) {
    if (adminShellAllowed(auth.session.roles)) {
      if (isAdminForbiddenTrainerSurface) {
        return <>{children}</>;
      }
      redirect("/admin");
    }
    redirect("/login");
  }

  const supabase = await createServerSupabaseClient();
  const identity = await readTrainerMenuIdentity(supabase, auth.session.userId);
  const account = trainerShellAccountFromProfile({
    email: auth.session.email,
    displayName: identity.displayName || auth.session.displayName,
    avatarUrl: identity.avatarUrl,
  });

  return (
    <CompanyLeaveProvider>
      <TrainerShell
        roles={auth.session.roles}
        account={account}
        isTrainerHubRoute={isTrainerHubRoute}
      >
        {children}
      </TrainerShell>
    </CompanyLeaveProvider>
  );
}