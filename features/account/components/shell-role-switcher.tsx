"use client";

import type { AppRole } from "@/features/account/domain/app-role";
import { showRoleSwitcher } from "@/features/account/domain/app-role";
import { RoleSwitcher } from "@/features/account/components/role-switcher";

type ShellRoleSwitcherProps = {
  roles: AppRole[];
  placement: "header" | "rail";
  railCollapsed?: boolean;
  className?: string;
  /** When the rail is hidden, keep the switcher in the header until this breakpoint. */
  headerVisibilityClassName?: string;
};

export function ShellRoleSwitcher({
  roles,
  placement,
  railCollapsed = false,
  className = "",
  headerVisibilityClassName = "sm:hidden",
}: ShellRoleSwitcherProps) {
  if (!showRoleSwitcher(new Set(roles))) {
    return null;
  }

  if (placement === "rail") {
    if (railCollapsed) {
      return null;
    }
    return <RoleSwitcher placement="rail" className={className} />;
  }

  if (railCollapsed) {
    return (
      <div className={className}>
        <RoleSwitcher placement="header" />
      </div>
    );
  }

  return (
    <div className={cxClass(headerVisibilityClassName, className)}>
      <RoleSwitcher placement="header" />
    </div>
  );
}

function cxClass(left: string, right: string): string {
  return [left, right].filter(Boolean).join(" ");
}