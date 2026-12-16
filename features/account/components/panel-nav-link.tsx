"use client";

import type { ReactNode } from "react";

import { NavItemBase } from "@/lib/ui/components/application/app-navigation/sidebar-navigation-base";

type PanelNavLinkProps = {
  href: string;
  current: boolean;
  children: ReactNode;
  onNavigate?: (href: string, event: React.MouseEvent) => void;
};

export function PanelNavLink({ href, current, children, onNavigate }: PanelNavLinkProps) {
  return (
    <NavItemBase
      type="link"
      variant="lpa"
      href={href}
      current={current}
      truncate={false}
      onClick={
        onNavigate
          ? (event) => {
              event.preventDefault();
              onNavigate(href, event);
            }
          : undefined
      }
    >
      {children}
    </NavItemBase>
  );
}