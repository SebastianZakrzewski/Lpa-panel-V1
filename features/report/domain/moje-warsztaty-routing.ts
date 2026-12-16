export type MojeWarsztatyTab = "month" | "list";

export function isMonthEditorRoute(params: { month?: string; tab?: string }): boolean {
  return Boolean(params.month && !params.tab);
}

export function parseMojeWarsztatyTab(raw: string | undefined): MojeWarsztatyTab {
  return raw === "list" ? "list" : "month";
}

export function parseYearParam(raw: string | undefined, fallbackYear: number): number {
  if (!raw || !/^\d{4}$/.test(raw)) {
    return fallbackYear;
  }
  const year = Number.parseInt(raw, 10);
  if (year < 2000 || year > 2100) {
    return fallbackYear;
  }
  return year;
}

export function parseMonthTileParam(raw: string | undefined): string | null {
  if (!raw || !/^\d{4}-\d{2}$/.test(raw)) {
    return null;
  }
  return `${raw}-01`;
}

export function monthTileQueryValue(monthIso: string): string {
  return monthIso.slice(0, 7);
}

export function buildMojeWarsztatyHubHref(input: {
  tab?: MojeWarsztatyTab;
  year: number;
  monthTile?: string | null;
  facilityId?: string | null;
}): string {
  const params = new URLSearchParams();
  params.set("tab", input.tab ?? "month");
  params.set("year", String(input.year));
  if (input.monthTile) {
    params.set("month", monthTileQueryValue(input.monthTile));
  }
  if (input.facilityId) {
    params.set("facility", input.facilityId);
  }
  return `/months?${params.toString()}`;
}

export function buildMonthEditorHref(
  monthYm: string,
  options?: { newWorkshop?: boolean; facilityId?: string },
): string {
  const params = new URLSearchParams({ month: monthYm });
  if (options?.newWorkshop) {
    params.set("newWorkshop", "1");
  }
  if (options?.facilityId) {
    params.set("facility", options.facilityId);
  }
  return `/months?${params.toString()}`;
}

export function parseNewWorkshopParam(raw: string | undefined): boolean {
  return raw === "1" || raw === "true";
}