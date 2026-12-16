"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { cx } from "@/utils/cx";

type PanelNavLinkProps = {
  href: string;
  current: boolean;
  children: ReactNode;
  onNavigate?: (href: string, event: React.MouseEvent) => void;
};

export function PanelNavLink({ href, current, children, onNavigate }: PanelNavLinkProps) {
  const className = cx(
    "block rounded-xl px-3 py-3 text-sm font-semibold text-primary no-underline transition-colors",
    current && "bg-secondary shadow-[inset_2px_0_0_0_var(--color-brand-solid)]",
    !current && "hover:bg-primary_hover",
  );

  if (onNavigate) {
    return (
      <a
        href={href}
        aria-current={current ? "page" : undefined}
        className={className}
        onClick={(event) => onNavigate(href, event)}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} aria-current={current ? "page" : undefined} className={className}>
      {children}
    </Link>
  );
}