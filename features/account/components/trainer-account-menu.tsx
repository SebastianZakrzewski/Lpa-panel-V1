"use client";

import type { ReactNode } from "react";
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
};

function MenuLink({
  href,
  children,
  current,
}: {
  href: string;
  children: ReactNode;
  current?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cx(
        focusRingClassName,
        "flex w-full rounded-lg px-2 py-2 text-sm font-medium text-primary no-underline hover:bg-tertiary",
        current && "bg-tertiary",
      )}
    >
      {children}
    </Link>
  );
}

export function TrainerAccountMenu({ account, roles }: Props) {
  const pathname = usePathname() ?? "";
  const onAdminShell = pathname.startsWith("/admin");
  const dualRole = showRoleSwitcher(new Set(roles));

  return (
    <AriaDialogTrigger>
      <AriaButton
        className={cx(
          focusRingClassName,
          "inline-flex shrink-0 cursor-pointer rounded-full outline-none",
        )}
        aria-label={`Konto: ${account.displayName}`}
      >
        <Avatar size="sm" initials={account.initials} alt={account.displayName} />
      </AriaButton>
      <AriaPopover
        placement="bottom end"
        offset={8}
        className={({ isEntering, isExiting }) =>
          cx(
            TRAINER_HUB_DROPDOWN_PANEL_CLASS,
            "w-64",
            isEntering && "animate-in fade-in duration-150 ease-out",
            isExiting && "animate-out fade-out duration-100 ease-in",
          )
        }
      >
        <AriaDialog className="outline-hidden">
          <div className="border-b border-secondary px-3 py-3">
            <p className="truncate text-sm font-semibold text-primary">{account.displayName}</p>
            {account.email ? (
              <p className="truncate text-xs text-tertiary">{account.email}</p>
            ) : null}
          </div>
          <div className="flex flex-col gap-0.5 p-1">
            <MenuLink href="/company" current={pathname.startsWith("/company")}>
              <span className="flex items-center gap-2">
                <User01 className="size-4 text-fg-quaternary" aria-hidden />
                Profil
              </span>
            </MenuLink>
            {dualRole ? (
              <>
                <p className="px-2 pt-2 pb-1 text-xs font-semibold text-tertiary">Przełącz panel</p>
                <MenuLink href="/months" current={!onAdminShell}>
                  Mój raport
                </MenuLink>
                <MenuLink href="/admin" current={onAdminShell}>
                  Administracja
                </MenuLink>
              </>
            ) : null}
            <a
              href="/auth/sign-out"
              className={cx(
                focusRingClassName,
                "mt-1 flex items-center gap-2 rounded-lg border-t border-secondary px-2 py-2.5 text-sm font-medium text-primary no-underline hover:bg-tertiary",
              )}
            >
              <LogOut01 className="size-4 text-fg-quaternary" aria-hidden />
              Wyloguj
            </a>
          </div>
        </AriaDialog>
      </AriaPopover>
    </AriaDialogTrigger>
  );
}