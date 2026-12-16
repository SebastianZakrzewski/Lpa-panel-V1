import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { CompanyLeaveProvider } from "@/features/account/components/company-leave-context";
import { TrainerShell } from "@/features/account/components/trainer-shell";
import {
  adminShellAllowed,
  requireSessionUser,
  trainerShellAllowed,
} from "@/features/account/server/load-session-roles";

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
    pathname === "/pulpit" || pathname === "/months" || pathname === "/reports";

  if (!trainerShellAllowed(auth.session.roles)) {
    if (adminShellAllowed(auth.session.roles)) {
      if (isFacilitiesRoute) {
        return <>{children}</>;
      }
      redirect("/admin");
    }
    redirect("/login");
  }

  return (
    <CompanyLeaveProvider>
      <TrainerShell
        roles={auth.session.roles}
        account={{
          email: auth.session.email,
          displayName: auth.session.displayName,
          initials: auth.session.initials,
        }}
        isTrainerHubRoute={isTrainerHubRoute}
      >
        {children}
      </TrainerShell>
    </CompanyLeaveProvider>
  );
}