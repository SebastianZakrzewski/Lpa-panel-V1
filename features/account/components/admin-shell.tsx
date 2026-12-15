"use client";

import type { ReactNode } from "react";

import type { AppRole } from "@/features/account/domain/app-role";
import { AdminPanelSidebar } from "@/features/account/components/admin-panel-sidebar";
import { ShellRoleSwitcher } from "@/features/account/components/shell-role-switcher";

type AdminShellProps = {
  children: ReactNode;
  roles: AppRole[];
};

export function AdminShell({ children, roles }: AdminShellProps) {
  return (
    <div className="flex min-h-screen bg-secondary">
      <aside className="hidden w-[var(--width-sidebar)] shrink-0 flex-col border-r border-secondary bg-secondary p-3 lg:flex">
        <AdminPanelSidebar />
        <div className="mt-auto pt-4">
          <ShellRoleSwitcher roles={roles} placement="rail" />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-end gap-3 border-b border-secondary bg-primary px-4 py-3 lg:hidden">
          <span className="mr-auto text-sm font-semibold text-primary">Panel LPA</span>
          <ShellRoleSwitcher roles={roles} placement="header" />
        </header>
        <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}