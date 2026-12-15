import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { ShellRoleSwitcher } from "@/features/account/components/shell-role-switcher";
import { CompanyLeaveProvider } from "@/features/account/components/company-leave-context";
import { TrainerShellNav } from "@/features/account/components/trainer-shell-nav";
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
      <div className="flex min-h-screen bg-secondary">
        <aside className="hidden w-[var(--width-sidebar)] flex-col border-r border-secondary bg-primary p-4 sm:flex">
          <TrainerShellNav />
          <ShellRoleSwitcher roles={auth.session.roles} placement="rail" />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-4 border-b border-secondary bg-primary px-4 py-3">
            <div className="sm:hidden">
              <TrainerShellNav />
            </div>
            <ShellRoleSwitcher roles={auth.session.roles} placement="header" />
          </header>
          <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
        </div>
      </div>
    </CompanyLeaveProvider>
  );
}