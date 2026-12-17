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
  const isTrainerHubRoute =
    pathname === "/pulpit" ||
    pathname === "/months" ||
    pathname === "/reports" ||
    pathname === "/settlements" ||
    pathname === "/facilities";

  if (!trainerShellAllowed(auth.session.roles)) {
    if (adminShellAllowed(auth.session.roles)) {
      if (isFacilitiesRoute) {
        return <>{children}</>;
      }
      redirect("/admin");
    }
    redirect("/login");
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const email = user?.email ?? "";
  const identity = await readTrainerMenuIdentity(supabase, auth.session.userId);
  const fallbackName =
    (email.includes("@") ? email.split("@")[0] : "") || "Trener";
  const account = trainerShellAccountFromProfile({
    email,
    displayName: identity.displayName || fallbackName,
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