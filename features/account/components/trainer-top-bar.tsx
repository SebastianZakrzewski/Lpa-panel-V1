"use client";

import { useEffect, useState } from "react";
import { SearchLg } from "@untitledui/icons";

import type { AppRole } from "@/features/account/domain/app-role";
import type { TrainerShellAccount } from "@/features/account/domain/trainer-shell-account";
import { TrainerAccountMenu } from "@/features/account/components/trainer-account-menu";
import { TrainerNotificationsMenu } from "@/features/account/components/trainer-notifications-menu";
import { TrainerSearchPanel } from "@/features/account/components/trainer-search-panel";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type TrainerTopBarProps = {
  roles: AppRole[];
  account: TrainerShellAccount;
  menuOpen: boolean;
  onOpenMenu: () => void;
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/** Full-width 48px chrome — Claude Platform–style top bar above rail + content. */
export function TrainerTopBar({ roles, account, menuOpen, onOpenMenu }: TrainerTopBarProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (isEditableTarget(event.target)) {
        return;
      }
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-3 border-b border-secondary bg-[#fcfcfc] px-4 md:px-6">
        <div className="flex min-w-0 shrink-0 items-center gap-3 md:w-64 md:shrink-0">
          <button
            type="button"
            className={cx(
              focusRingClassName,
              "inline-flex h-7 shrink-0 items-center rounded-lg bg-black/5 px-2.5 text-sm font-medium text-primary md:hidden",
            )}
            aria-expanded={menuOpen}
            aria-controls="trainer-mobile-nav"
            onClick={onOpenMenu}
          >
            Menu
          </button>
          <p className="hidden truncate text-[13px] font-medium text-primary md:block">Panel LPA</p>
          <p className="truncate text-[13px] font-medium text-primary md:hidden">Life Plan Academy</p>
        </div>

        <div className="flex min-w-0 flex-1 justify-center">
          <button
            type="button"
            className={cx(
              focusRingClassName,
              "hidden h-8 w-full max-w-md items-center gap-2 rounded-full bg-tertiary px-3 text-left text-[13px] leading-5 text-tertiary md:flex",
            )}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen(true)}
          >
            <SearchLg className="size-4 shrink-0" aria-hidden />
            <span className="flex-1 truncate font-normal">Szukaj w panelu…</span>
            <kbd className="hidden rounded border border-secondary bg-primary px-1.5 py-0.5 font-mono text-xs text-tertiary lg:inline">
              Ctrl+K
            </kbd>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            className={cx(
              focusRingClassName,
              "inline-flex size-8 items-center justify-center rounded-lg text-fg-quaternary hover:bg-black/5 md:hidden",
            )}
            aria-label="Szukaj w panelu"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen(true)}
          >
            <SearchLg className="size-5" aria-hidden />
          </button>
          <TrainerNotificationsMenu />
          <TrainerAccountMenu account={account} roles={roles} />
        </div>
      </header>
      <TrainerSearchPanel isOpen={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}