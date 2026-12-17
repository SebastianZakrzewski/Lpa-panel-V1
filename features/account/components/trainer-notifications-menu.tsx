"use client";

import { Bell01 } from "@untitledui/icons";
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Popover as AriaPopover,
} from "react-aria-components";

import { TRAINER_HUB_DROPDOWN_PANEL_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

const iconButtonClassName = cx(
  focusRingClassName,
  "relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-fg-quaternary hover:bg-black/5",
);

export function TrainerNotificationsMenu() {
  return (
    <AriaDialogTrigger>
      <AriaButton className={iconButtonClassName} aria-label="Powiadomienia">
        <Bell01 className="size-5" aria-hidden />
      </AriaButton>
      <AriaPopover
        placement="bottom end"
        offset={8}
        className={({ isEntering, isExiting }) =>
          cx(
            TRAINER_HUB_DROPDOWN_PANEL_CLASS,
            "w-80",
            isEntering && "animate-in fade-in duration-150 ease-out",
            isExiting && "animate-out fade-out duration-100 ease-in",
          )
        }
      >
        <AriaDialog className="outline-hidden" aria-label="Powiadomienia">
          <div className="border-b border-secondary px-4 py-3">
            <h2 className="text-sm font-semibold text-primary">Powiadomienia</h2>
          </div>
          <p className="px-3 py-2.5 text-[13px] text-tertiary">Brak nowych powiadomień.</p>
        </AriaDialog>
      </AriaPopover>
    </AriaDialogTrigger>
  );
}