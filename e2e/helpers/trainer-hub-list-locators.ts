import type { Locator, Page } from "@playwright/test";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function facilityListOn(page: Page): Locator {
  return page.getByRole("list", { name: "Lista placówek" });
}

/** Row-open control; avoids matching `Usuń <name>` trash buttons (E09 list parity). */
export function facilityRowOpenButton(list: Locator, facilityName: string): Locator {
  return list.getByRole("button", { name: new RegExp(`^${escapeRegExp(facilityName)}`) });
}

export function workshopListOn(page: Page): Locator {
  return page.getByRole("list", { name: "Warsztaty w miesiącu" });
}

export function mojeWarsztatyWorkshopListOn(page: Page): Locator {
  return page.getByRole("list", { name: "Lista warsztatów" });
}

/** Opens workshop detail from the month list; avoids matching `Usuń Warsztat N` controls. */
export function workshopRowOpenButton(list: Locator, workshopIndex: number): Locator {
  return list.getByRole("button", { name: new RegExp(`^Warsztat ${workshopIndex}\\b`) });
}