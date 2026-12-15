"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";

/**
 * Trainer shell navigation including facilities (E02); lives under facilities so
 * features/account stays unchanged vs integration after E02.0 merge.
 */
export function TrainerShellNav() {
  const { attemptNavigate } = useCompanyLeave();
  const currentPath = usePathname() ?? "";

  const linkClass = (path: string) =>
    currentPath.startsWith(path) ? "font-semibold underline" : "underline";

  return (
    <nav aria-label="Nawigacja trenera" className="mx-auto flex max-w-4xl gap-4 text-sm">
      <a
        href="/months"
        className={linkClass("/months")}
        onClick={(event) => {
          event.preventDefault();
          attemptNavigate("/months");
        }}
      >
        Miesiące
      </a>
      <Link
        href="/facilities"
        className={linkClass("/facilities")}
        onClick={(event) => {
          event.preventDefault();
          attemptNavigate("/facilities");
        }}
      >
        Placówki
      </Link>
      <a
        href="/company"
        className={linkClass("/company")}
        onClick={(event) => {
          event.preventDefault();
          attemptNavigate("/company");
        }}
      >
        Profil firmy
      </a>
    </nav>
  );
}