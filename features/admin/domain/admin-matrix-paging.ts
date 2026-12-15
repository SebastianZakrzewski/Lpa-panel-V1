import {
  formatAdminPagerLabel,
  parseAdminListPageParam,
} from "@/features/facilities/domain/admin-facilities-paging";

export const ADMIN_MATRIX_PAGE_SIZE = 25;

export { formatAdminPagerLabel, parseAdminListPageParam };

export function resolveAdminMatrixPage(params: {
  pageParam: string | undefined;
  totalCount: number;
}): { page: number; redirectToPage: number | null } {
  const totalPages = Math.max(
    1,
    Math.ceil(params.totalCount / ADMIN_MATRIX_PAGE_SIZE),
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