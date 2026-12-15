import { describe, expect, it } from "vitest";

import {
  ADMIN_FACILITY_PAGE_SIZE,
  formatAdminPagerLabel,
  parseAdminListPageParam,
  resolveAdminFacilitiesPage,
} from "@/features/facilities/domain/admin-facilities-paging";

describe("unit / admin facilities paging (E02-REQ-96, 97, 101, 102, 119)", () => {
  it("defaults to page 1 without a page param (E02-REQ-97)", () => {
    expect(parseAdminListPageParam(undefined)).toBe("default");
    expect(parseAdminListPageParam("")).toBe("default");
    expect(
      resolveAdminFacilitiesPage({ pageParam: undefined, totalCount: 40 }).page,
    ).toBe(1);
  });

  it("uses 25 rows per page (E02-REQ-96)", () => {
    expect(ADMIN_FACILITY_PAGE_SIZE).toBe(25);
    expect(
      resolveAdminFacilitiesPage({ pageParam: "2", totalCount: 26 }).page,
    ).toBe(2);
  });

  it("redirects invalid page to the last page (E02-REQ-102)", () => {
    expect(
      resolveAdminFacilitiesPage({ pageParam: "0", totalCount: 10 }).redirectToPage,
    ).toBe(1);
    expect(
      resolveAdminFacilitiesPage({ pageParam: "x", totalCount: 10 }).redirectToPage,
    ).toBe(1);
  });

  it("redirects past-the-end page to the last page (E02-REQ-101)", () => {
    const resolved = resolveAdminFacilitiesPage({ pageParam: "9", totalCount: 26 });
    expect(resolved.redirectToPage).toBe(2);
    expect(resolved.page).toBe(2);
  });

  it("formats pager copy (E02-REQ-119)", () => {
    expect(formatAdminPagerLabel(1, 2)).toBe("Strona 1 z 2");
  });
});