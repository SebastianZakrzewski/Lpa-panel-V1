"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu02, SearchLg, X as CloseIcon } from "@untitledui/icons";

import type { AppRole } from "@/features/account/domain/app-role";
import { ShellRoleSwitcher } from "@/features/account/components/shell-role-switcher";
import { TrainerNotificationsMenu } from "@/features/account/components/trainer-notifications-menu";
import { TrainerSearchPanel } from "@/features/account/components/trainer-search-panel";
import {
  TRAINER_SHELL_CHROME_BG_CLASS,
  TRAINER_SHELL_HAIRLINE_BORDER_COLOR_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type TrainerTopBarProps = {
  roles: AppRole[];
  menuOpen: boolean;
  onToggleMenu: () => void;
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/** Full-width 48px chrome — Claude Platform–style top bar above rail + content. */
export function TrainerTopBar({ roles, menuOpen, onToggleMenu }: TrainerTopBarProps) {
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
      <header
        className={cx(
          "sticky top-0 z-40 grid h-auto grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-b px-4 md:flex md:h-12 md:gap-3 md:px-6",
          TRAINER_SHELL_CHROME_BG_CLASS,
          "border-b",
          TRAINER_SHELL_HAIRLINE_BORDER_COLOR_CLASS,
        )}
      >
        <div className="flex h-12 min-w-0 items-center gap-3">
          <Link href="/pulpit" className="flex min-w-0 items-center gap-2.5 text-primary no-underline">
            <img src="/images/brand/lpa-mark.png" alt="" className="h-8 w-auto shrink-0" />
            <span className="truncate font-display text-[17px] font-medium leading-none tracking-[-0.03em]">
              Panel LifePlan Academy
            </span>
          </Link>
        </div>

        <div className="hidden min-w-0 flex-1 justify-center md:flex">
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

        <ShellRoleSwitcher
          roles={roles}
          placement="header"
          headerVisibilityClassName="col-span-2 pb-2 md:col-auto md:pb-0"
        />
        <div className="col-start-2 row-start-1 flex h-12 shrink-0 items-center gap-1 sm:gap-2 md:col-auto md:row-auto">
          <button
            type="button"
            className={cx(
              focusRingClassName,
              "inline-flex size-8 items-center justify-center rounded-lg text-fg-quaternary hover:bg-black/5 md:hidden",
            )}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen(true)}
          >
            <SearchLg className="size-5" aria-hidden />
            <span className="sr-only">Szukaj w panelu</span>
          </button>
          <TrainerNotificationsMenu />
          <button
            type="button"
            className={cx(
              focusRingClassName,
              "inline-flex size-8 items-center justify-center rounded-lg text-primary hover:bg-black/5 md:hidden",
            )}
            aria-label={menuOpen ? "Zamknij menu" : "Menu"}
            aria-expanded={menuOpen}
            aria-controls="trainer-mobile-nav"
            onClick={onToggleMenu}
          >
            {menuOpen ? <CloseIcon className="size-5" aria-hidden /> : <Menu02 className="size-5" aria-hidden />}
          </button>
        </div>
      </header>
      <TrainerSearchPanel isOpen={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}