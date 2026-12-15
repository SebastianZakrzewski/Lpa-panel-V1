export const ADMIN_FACILITY_PAGE_SIZE = 25;

export function parseAdminListPageParam(
  raw: string | undefined,
): number | "default" | "invalid" {
  if (raw === undefined || raw === "") {
    return "default";
  }
  if (!/^\d+$/.test(raw)) {
    return "invalid";
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 1) {
    return "invalid";
  }
  return value;
}

export function resolveAdminFacilitiesPage(params: {
  pageParam: string | undefined;
  totalCount: number;
}): { page: number; redirectToPage: number | null } {
  const totalPages = Math.max(
    1,
    Math.ceil(params.totalCount / ADMIN_FACILITY_PAGE_SIZE),
  );
  const parsed = parseAdminListPageParam(params.pageParam);

  if (parsed === "default") {
    return { page: 1, redirectToPage: null };
  }
  if (parsed === "invalid") {
    return { page: totalPages, redirectToPage: totalPages };
  }
  if (parsed > totalPages) {
    return { page: totalPages, redirectToPage: totalPages };
  }
  return { page: parsed, redirectToPage: null };
}

export function formatAdminPagerLabel(page: number, totalPages: number): string {
  return `Strona ${page} z ${totalPages}`;
}