import type { ReadonlyURLSearchParams } from "next/navigation";

import type { TrainerPanelNavItem } from "@/features/account/trainer-panel-nav-items";

export type TrainerPanelNavActiveInput = {
  pathname: string;
  searchParams: URLSearchParams | ReadonlyURLSearchParams | null;
};

function isReportsEnteredFromMojeWarsztaty(
  pathname: string,
  searchParams: URLSearchParams | ReadonlyURLSearchParams | null,
): boolean {
  return pathname.startsWith("/reports") && searchParams?.get("returnTo") === "months";
}

export function isTrainerPanelNavItemActive(
  item: TrainerPanelNavItem,
  { pathname, searchParams }: TrainerPanelNavActiveInput,
): boolean {
  if (isReportsEnteredFromMojeWarsztaty(pathname, searchParams)) {
    if (item.href === "/months") {
      return true;
    }
    if (item.href === "/reports") {
      return false;
    }
  }
  return item.match(pathname);
}