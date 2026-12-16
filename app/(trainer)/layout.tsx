import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { ShellRoleSwitcher } from "@/features/account/components/shell-role-switcher";
import { CompanyLeaveProvider } from "@/features/account/components/company-leave-context";
import { TrainerPanelBottomTabs } from "@/features/account/components/trainer-panel-bottom-tabs";
import { TrainerPanelSidebar } from "@/features/account/components/trainer-panel-sidebar";
import {
  adminShellAllowed,
  requireSessionUser,
  trainerShellAllowed,
} from "@/features/account/server/load-session-roles";
import { MOJE_WARSZTATY_MAIN_CLASS } from "@/features/report/components/moje-warsztaty-page-layout";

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
  const isPulpit = pathname === "/pulpit";
  const isMojeWarsztaty = pathname === "/months";
  const useWideTrainerMain = isPulpit || isMojeWarsztaty;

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
        <aside className="hidden w-[var(--width-sidebar)] shrink-0 flex-col border-r border-secondary bg-tertiary p-3 sm:flex">
          <TrainerPanelSidebar />
          <div className="mt-auto pt-4">
            <ShellRoleSwitcher roles={auth.session.roles} placement="rail" />
          </div>
        </aside>
        <div
          className={`flex min-w-0 flex-1 flex-col ${useWideTrainerMain ? "bg-white" : ""}`}
        >
          <header className="flex items-center justify-end gap-4 border-b border-secondary bg-primary px-4 py-3 sm:hidden">
            <ShellRoleSwitcher roles={auth.session.roles} placement="header" />
          </header>
          <main
            className={`w-full flex-1 ${
              isMojeWarsztaty
                ? MOJE_WARSZTATY_MAIN_CLASS
                : `mx-auto py-8 pb-24 sm:pb-8 lg:pb-8 ${useWideTrainerMain ? "max-w-7xl px-4" : "max-w-4xl px-4"}`
            }`}
          >
            {children}
          </main>
          <TrainerPanelBottomTabs />
        </div>
      </div>
    </CompanyLeaveProvider>
  );
}