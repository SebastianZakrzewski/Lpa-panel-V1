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

/** Row-open control for `Warsztat N`; `(?!\d)` avoids `Warsztat 1` matching `Warsztat 10`, and matches when the model label follows the index without a word boundary. */
export function workshopRowOpenButton(list: Locator, workshopIndex: number): Locator {
  return list.getByRole("button", { name: new RegExp(`^Warsztat ${workshopIndex}(?!\\d)`) });
}