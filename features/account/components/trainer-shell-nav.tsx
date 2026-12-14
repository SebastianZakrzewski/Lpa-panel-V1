"use client";

import { usePathname } from "next/navigation";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";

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