import { describe, expect, it } from "vitest";

import {
  escapePostgrestIlikePattern,
  hasActiveFacilityListFilters,
  matchesFacilityListFilters,
} from "@/features/facilities/domain/facility-list-filters";

describe("unit / facility list filters (AD-101)", () => {
  const row = {
    name: "Placówka Alfa",
    city: "Warszawa",
    voivodeship_code: "mazowieckie",
  };

  it("matches case-insensitive substrings in name or city", () => {
    expect(matchesFacilityListFilters(row, { search: "alfa", voivodeshipCode: "" })).toBe(
      true,
    );
    expect(matchesFacilityListFilters(row, { search: "WARSZ", voivodeshipCode: "" })).toBe(
      true,
    );
    expect(matchesFacilityListFilters(row, { search: "kraków", voivodeshipCode: "" })).toBe(
      false,
    );
  });

  it("combines voivodeship filter with search", () => {
    expect(
      matchesFacilityListFilters(row, {
        search: "alfa",
        voivodeshipCode: "mazowieckie",
      }),
    ).toBe(true);
    expect(
      matchesFacilityListFilters(row, {
        search: "alfa",
        voivodeshipCode: "malopolskie",
      }),
    ).toBe(false);
  });

  it("detects active filters", () => {
    expect(hasActiveFacilityListFilters({ search: "", voivodeshipCode: "" })).toBe(false);
    expect(hasActiveFacilityListFilters({ search: "a", voivodeshipCode: "" })).toBe(true);
  });

  it("escapes ilike metacharacters", () => {
    expect(escapePostgrestIlikePattern("100%_ok")).toBe("100\\%\\_ok");
  });
});