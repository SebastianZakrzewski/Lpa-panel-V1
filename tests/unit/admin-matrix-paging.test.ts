import { describe, expect, it } from "vitest";

import {
  ADMIN_MATRIX_PAGE_SIZE,
  formatAdminMatrixRangeLabel,
  parseAdminMatrixShowAllParam,
  resolveAdminMatrixPage,
} from "@/features/admin/domain/admin-matrix-paging";

describe("unit / admin matrix paging (BUG-021)", () => {
  it("uses page size 50", () => {
    expect(ADMIN_MATRIX_PAGE_SIZE).toBe(50);
  });

  it("parses all=1 show-all param", () => {
    expect(parseAdminMatrixShowAllParam(undefined)).toBe(false);
    expect(parseAdminMatrixShowAllParam("1")).toBe(true);
    expect(parseAdminMatrixShowAllParam("0")).toBe(false);
  });

  it("skips page redirects when show all is enabled", () => {
    expect(
      resolveAdminMatrixPage({ pageParam: "99", totalCount: 200, showAll: true }),
    ).toEqual({ page: 1, redirectToPage: null });
  });

  it("formats range label for paged and show-all modes", () => {
    expect(
      formatAdminMatrixRangeLabel({
        page: 1,
        pageSize: 50,
        pageRowCount: 50,
        totalCount: 120,
        showAll: false,
      }),
    ).toBe("Wyświetlono 1–50 z 120 trenerów");

    expect(
      formatAdminMatrixRangeLabel({
        page: 2,
        pageSize: 50,
        pageRowCount: 20,
        totalCount: 70,
        showAll: false,
      }),
    ).toBe("Wyświetlono 51–70 z 70 trenerów");

    expect(
      formatAdminMatrixRangeLabel({
        page: 1,
        pageSize: 50,
        pageRowCount: 28,
        totalCount: 28,
        showAll: true,
      }),
    ).toBe("Wyświetlono 1–28 z 28 trenerów");

    expect(
      formatAdminMatrixRangeLabel({
        page: 1,
        pageSize: 50,
        pageRowCount: 0,
        totalCount: 0,
        showAll: false,
      }),
    ).toBe("Wyświetlono 0 z 0 trenerów");
  });
});