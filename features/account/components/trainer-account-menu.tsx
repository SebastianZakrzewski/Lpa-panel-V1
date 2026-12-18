"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut01, User01 } from "@untitledui/icons";
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Popover as AriaPopover,
} from "react-aria-components";

import type { AppRole } from "@/features/account/domain/app-role";
import { showRoleSwitcher } from "@/features/account/domain/app-role";
import type { TrainerShellAccount } from "@/features/account/domain/trainer-shell-account";
import { Avatar } from "@/components/base/avatar/avatar";
import { TRAINER_HUB_DROPDOWN_PANEL_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  account: TrainerShellAccount;
  roles: AppRole[];
  /** `rail` sits at the bottom of the trainer nav, like Claude Console. */
  placement?: "top" | "rail";
  /** Mobile menu passes this so Profil closes the full-screen sheet. */
  onNavigate?: () => void;
};

function MenuLink({
  href,
  children,
  current,
  onNavigate,
}: {
  href: string;
  children: ReactNode;
  current?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      onClick={() => onNavigate?.()}
      className={cx(
        focusRingClassName,
        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium leading-5 text-primary no-underline hover:bg-[#f7f7f7]",
        current && "bg-[#f7f7f7]",
      )}
    >
      {children}
    </Link>
  );
}

const signOutButtonClassName = cx(
  focusRingClassName,
  "flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left text-[13px] font-medium leading-5 text-primary hover:bg-[#f7f7f7]",
);

function SignOutMenuRow({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <form
      action="/auth/sign-out"
      method="post"
      className="w-full"
      onSubmit={() => onNavigate?.()}
    >
      <button type="submit" className={signOutButtonClassName}>
        <LogOut01 className="size-4 shrink-0 text-fg-quaternary" aria-hidden />
        Wyloguj
      </button>
    </form>
  );
}

export function TrainerAccountMenu({ account, roles, placement = "top", onNavigate }: Props) {
  const pathname = usePathname() ?? "";
  const onAdminShell = pathname.startsWith("/admin");
  const dualRole = showRoleSwitcher(new Set(roles));
  const inRail = placement === "rail";
  const railNameId = useId();

  const identityLine = account.email || account.displayName;

  if (onNavigate) {
    return (
      <div className="flex flex-col">
        <p className="truncate px-2.5 pt-1 pb-1.5 text-[13px] leading-5 text-tertiary">{identityLine}</p>
        <div className="flex flex-col gap-1 px-1">
          <MenuLink href="/company" current={pathname.startsWith("/company")} onNavigate={onNavigate}>
            <User01 className="size-4 shrink-0 text-fg-quaternary" aria-hidden />
            Profil
          </MenuLink>
          {dualRole ? (
            <>
              <MenuLink href="/months" current={!onAdminShell} onNavigate={onNavigate}>
                Mój raport
              </MenuLink>
              <MenuLink href="/admin" current={onAdminShell} onNavigate={onNavigate}>
                Administracja
              </MenuLink>
            </>
          ) : null}
        </div>
        <div className="mt-1 border-t border-black/10 px-1 pt-1">
          <SignOutMenuRow onNavigate={onNavigate} />
        </div>
      </div>
    );
  }

  return (
    <AriaDialogTrigger>
      <AriaButton
        className={cx(
          focusRingClassName,
          "cursor-pointer",
          inRail
            ? "flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-black/5"
            : "inline-flex shrink-0 rounded-full",
        )}
        aria-label={inRail ? undefined : `Konto: ${account.displayName}`}
        aria-labelledby={inRail ? railNameId : undefined}
      >
        <Avatar size="sm" src={account.avatarUrl} initials={account.initials} alt="" />
        {inRail ? (
          <span className="min-w-0 flex-1">
            <span
              id={railNameId}
              className="block truncate text-[13px] font-medium leading-5 text-primary"
            >
              {account.displayName}
            </span>
            {account.email ? (
              <span className="block truncate text-xs leading-4 text-tertiary">{account.email}</span>
            ) : null}
          </span>
        ) : null}
      </AriaButton>
      <AriaPopover
        placement={inRail ? "top start" : "bottom end"}
        offset={8}
        className={({ isEntering, isExiting }) =>
          cx(
            TRAINER_HUB_DROPDOWN_PANEL_CLASS,
            "w-[18.5rem]",
            isEntering && "animate-in fade-in duration-150 ease-out",
            isExiting && "animate-out fade-out duration-100 ease-in",
          )
        }
      >
        <AriaDialog className="outline-hidden">
          <p className="truncate px-3.5 pt-3 pb-1.5 text-[13px] leading-5 text-tertiary">{identityLine}</p>
          <div className="flex flex-col px-1.5 pb-1">
            <MenuLink href="/company" current={pathname.startsWith("/company")}>
              <User01 className="size-4 shrink-0 text-fg-quaternary" aria-hidden />
              Profil
            </MenuLink>
            {dualRole ? (
              <>
                <MenuLink href="/months" current={!onAdminShell}>
                  Mój raport
                </MenuLink>
                <MenuLink href="/admin" current={onAdminShell}>
                  Administracja
                </MenuLink>
              </>
            ) : null}
          </div>
          <div className="border-t border-black/10 px-1.5 py-1">
            <SignOutMenuRow />
          </div>
        </AriaDialog>
      </AriaPopover>
    </AriaDialogTrigger>
  );
}