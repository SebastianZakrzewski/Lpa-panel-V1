import {
  formatAdminPagerLabel,
  parseAdminListPageParam,
} from "@/features/facilities/domain/admin-facilities-paging";

export const ADMIN_MATRIX_PAGE_SIZE = 50;

export { formatAdminPagerLabel, parseAdminListPageParam };

export function parseAdminMatrixShowAllParam(raw: string | undefined): boolean {
  return raw === "1" || raw === "true";
}

export function formatAdminMatrixRangeLabel(params: {
  page: number;
  pageSize: number;
  pageRowCount: number;
  totalCount: number;
  showAll: boolean;
}): string {
  if (params.totalCount === 0) {
    return "Wyświetlono 0 z 0 trenerów";
  }
  if (params.showAll) {
    return `Wyświetlono 1–${params.totalCount} z ${params.totalCount} trenerów`;
  }
  const from = (params.page - 1) * params.pageSize + 1;
  const to = from + params.pageRowCount - 1;
  return `Wyświetlono ${from}–${to} z ${params.totalCount} trenerów`;
}

export function resolveAdminMatrixPage(params: {
  pageParam: string | undefined;
  totalCount: number;
  showAll?: boolean;
}): { page: number; redirectToPage: number | null } {
  if (params.showAll) {
    return { page: 1, redirectToPage: null };
  }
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