export type TrainerPanelNavItem = {
  href: string;
  label: string;
  match: (pathname: string) => boolean;
};

export const TRAINER_PANEL_NAV_ITEMS: readonly TrainerPanelNavItem[] = [
  {
    href: "/pulpit",
    label: "Pulpit",
    match: (pathname) => pathname.startsWith("/pulpit"),
  },
  {
    href: "/reports",
    label: "Raporty",
    match: (pathname) => pathname.startsWith("/reports"),
  },
  {
    href: "/months",
    label: "Moje warsztaty",
    match: (pathname) => pathname.startsWith("/months"),
  },
  {
    href: "/facilities",
    label: "Placówki",
    match: (pathname) => pathname.startsWith("/facilities"),
  },
  {
    href: "/company",
    label: "Profil",
    match: (pathname) => pathname.startsWith("/company"),
  },
] as const;