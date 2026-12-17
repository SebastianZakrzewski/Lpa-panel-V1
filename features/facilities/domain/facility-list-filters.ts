/**
 * Facility list search and voivodeship filters (AD-101).
 */

export type FacilityListFilterParams = {
  search: string;
  voivodeshipCode: string;
};

export function parseFacilityListFilterParams(
  raw: { q?: string; voivodeship?: string } | undefined,
): FacilityListFilterParams {
  return {
    search: (raw?.q ?? "").trim(),
    voivodeshipCode: (raw?.voivodeship ?? "").trim(),
  };
}

export function hasActiveFacilityListFilters(params: FacilityListFilterParams): boolean {
  return params.search !== "" || params.voivodeshipCode !== "";
}

/** Escape `%`, `_`, and `\` for PostgREST ilike patterns. */
export function escapePostgrestIlikePattern(term: string): string {
  return term.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

export function matchesFacilityListFilters(
  row: { name: string; city: string | null; voivodeship_code?: string | null },
  params: FacilityListFilterParams,
): boolean {
  if (params.voivodeshipCode !== "") {
    if ((row.voivodeship_code ?? "") !== params.voivodeshipCode) {
      return false;
    }
  }
  if (params.search === "") {
    return true;
  }
  const needle = params.search.toLocaleLowerCase("pl-PL");
  const name = row.name.toLocaleLowerCase("pl-PL");
  const city = (row.city ?? "").toLocaleLowerCase("pl-PL");
  return name.includes(needle) || city.includes(needle);
}

export function buildAdminFacilitiesListQuery(params: {
  page?: number;
  filters: FacilityListFilterParams;
}): string {
  const search = new URLSearchParams();
  if (params.page != null && params.page > 1) {
    search.set("page", String(params.page));
  }
  if (params.filters.search !== "") {
    search.set("q", params.filters.search);
  }
  if (params.filters.voivodeshipCode !== "") {
    search.set("voivodeship", params.filters.voivodeshipCode);
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}