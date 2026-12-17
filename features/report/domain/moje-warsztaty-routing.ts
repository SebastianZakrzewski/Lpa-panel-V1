export type MojeWarsztatyTab = "month" | "list" | "calendar";

export function isMonthEditorRoute(params: {
  month?: string;
  tile?: string;
  year?: string;
  tab?: string;
}): boolean {
  return Boolean(params.month && !params.tile && !params.year && !params.tab);
}

export function parseMojeWarsztatyTab(
  raw: string | undefined,
  surface: "reports" | "workshops" = "reports",
): MojeWarsztatyTab {
  if (surface === "workshops") {
    return "list";
  }
  return raw === "list" ? "list" : "month";
}

export function parseWorkshopDetailParam(raw: string | undefined): string | null {
  if (!raw || raw.length < 8) {
    return null;
  }
  return raw;
}

export function parseCalendarMonthParam(
  raw: string | undefined,
  year: number,
): string {
  if (raw && /^\d{4}-\d{2}$/.test(raw)) {
    const parsedYear = Number.parseInt(raw.slice(0, 4), 10);
    if (parsedYear === year) {
      return raw;
    }
  }
  const now = new Date();
  const currentYear = now.getFullYear();
  const month =
    year === currentYear ? String(now.getMonth() + 1).padStart(2, "0") : "01";
  return `${year}-${month}`;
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

export function buildRaportyHubHref(input: {
  year: number;
  monthTile?: string | null;
}): string {
  const params = new URLSearchParams();
  params.set("year", String(input.year));
  if (input.monthTile) {
    params.set("tile", monthTileQueryValue(input.monthTile));
  }
  return `/reports?${params.toString()}`;
}

export function buildMojeWarsztatyHubHref(input: {
  year: number;
  facilityId?: string | null;
  tab?: Exclude<MojeWarsztatyTab, "month">;
  workshopId?: string | null;
  calendarMonth?: string | null;
}): string {
  const params = new URLSearchParams();
  params.set("year", String(input.year));
  if (input.tab === "calendar") {
    params.set("tab", "calendar");
  }
  if (input.facilityId) {
    params.set("facility", input.facilityId);
  }
  if (input.workshopId) {
    params.set("workshop", input.workshopId);
  }
  if (input.calendarMonth) {
    params.set("calMonth", input.calendarMonth);
  }
  return `/months?${params.toString()}`;
}

export function buildMojeWarsztatyListaWarsztatowHref(input: {
  year: number;
  facilityId?: string | null;
}): string {
  return `${buildMojeWarsztatyHubHref({ year: input.year, facilityId: input.facilityId, tab: "list" })}#lista-warsztatow`;
}

export type MonthEditorReturnTo = "months";

export function parseMonthEditorReturnTo(
  raw: string | undefined,
): MonthEditorReturnTo | null {
  return raw === "months" ? "months" : null;
}

export function buildMonthEditorHref(
  monthYm: string,
  options?: {
    newWorkshop?: boolean;
    editWorkshop?: string;
    facilityId?: string;
    returnTo?: MonthEditorReturnTo;
  },
): string {
  const params = new URLSearchParams({ month: monthYm });
  if (options?.newWorkshop) {
    params.set("newWorkshop", "1");
  }
  if (options?.editWorkshop) {
    params.set("editWorkshop", options.editWorkshop);
  }
  if (options?.facilityId) {
    params.set("facility", options.facilityId);
  }
  if (options?.returnTo) {
    params.set("returnTo", options.returnTo);
  }
  return `/reports?${params.toString()}`;
}

export function legacyMonthsPathSearchToReports(search: string): string | null {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const tab = params.get("tab");
  const month = params.get("month");
  const year = params.get("year");
  const facility = params.get("facility");
  const newWorkshop = params.get("newWorkshop");
  const returnTo = params.get("returnTo");

  if (tab === "list") {
    return null;
  }

  if (month && tab !== "month" && !year) {
    const next = new URLSearchParams({ month });
    if (newWorkshop) {
      next.set("newWorkshop", newWorkshop);
    }
    if (facility) {
      next.set("facility", facility);
    }
    if (returnTo) {
      next.set("returnTo", returnTo);
    }
    return `/reports?${next.toString()}`;
  }

  if (tab === "month" || (month && year)) {
    const next = new URLSearchParams();
    if (year) {
      next.set("year", year);
    }
    if (month) {
      next.set("tile", month);
    }
    return `/reports?${next.toString()}`;
  }

  return null;
}

export function parseNewWorkshopParam(raw: string | undefined): boolean {
  return raw === "1" || raw === "true";
}