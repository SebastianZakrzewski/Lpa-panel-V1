import type { FC, HTMLAttributes } from "react";

import {
  BarChartSquare02,
  Building07,
  Calendar,
  File05,
  Receipt,
} from "@untitledui/icons";

export type TrainerPanelNavItem = {
  href: string;
  label: string;
  icon: FC<HTMLAttributes<HTMLOrSVGElement>>;
  match: (pathname: string) => boolean;
};

export const TRAINER_PANEL_NAV_ITEMS: readonly TrainerPanelNavItem[] = [
  {
    href: "/pulpit",
    label: "Pulpit",
    icon: BarChartSquare02,
    match: (pathname) => pathname.startsWith("/pulpit"),
  },
  {
    href: "/reports",
    label: "Raporty",
    icon: File05,
    match: (pathname) => pathname.startsWith("/reports"),
  },
  {
    href: "/months",
    label: "Moje warsztaty",
    icon: Calendar,
    match: (pathname) => pathname.startsWith("/months"),
  },
  {
    href: "/facilities",
    label: "Placówki",
    icon: Building07,
    match: (pathname) => pathname.startsWith("/facilities"),
  },
  {
    href: "/settlements",
    label: "Rozliczenia",
    icon: Receipt,
    match: (pathname) => pathname.startsWith("/settlements"),
  },
] as const;