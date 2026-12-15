import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

import { WORKSHOP_EXPORT_PAGE_SIZE } from "@/features/admin/domain/admin-export-workbook";

type Client = SupabaseClient<Database, "lpa">;

export type SubmittedWorkshopQueryMode = "submitted-only" | "unfiltered-for-mutation-test";

const WORKSHOP_EXPORT_SELECT = `
  id,
  trainer_id,
  facility_id,
  organizer,
  own_pricing,
  children,
  teaching_periods,
  delivery_date,
  frozen_amount_grosz,
  trainers!inner (
    company_name,
    created_at,
    monthly_reports!inner (
      status,
      kind,
      month,
      trainer_id
    )
  ),
  facilities (
    name
  )
`;

export type SubmittedWorkshopExportRow = {
  id: string;
  trainer_id: string;
  facility_id: string | null;
  organizer: string | null;
  own_pricing: string | null;
  children: number | null;
  teaching_periods: number | null;
  delivery_date: string;
  frozen_amount_grosz: number | null;
  trainers: {
    company_name: string | null;
    created_at: string;
    monthly_reports: Array<{
      status: string;
      kind: string;
      month: string;
      trainer_id: string;
    }>;
  };
  facilities: { name: string | null } | null;
};

type QueryOptions = {
  head?: boolean;
};

/** Shared PostgREST builder for count and paged list (architect delta INV-7a–b). */
export function buildSubmittedWorkshopsExportQuery(
  client: Client,
  month: string,
  mode: SubmittedWorkshopQueryMode = "submitted-only",
  options: QueryOptions = {},
) {
  let query = client
    .from("workshops")
    .select(WORKSHOP_EXPORT_SELECT, { count: "exact", head: options.head ?? false })
    .eq("report_month", month)
    .order("delivery_date", { ascending: true })
    .order("id", { ascending: true });

  if (mode === "submitted-only") {
    query = query
      .eq("trainers.monthly_reports.month", month)
      .eq("trainers.monthly_reports.status", "submitted")
      .eq("trainers.monthly_reports.kind", "workshops");
  }

  return query;
}

export async function countSubmittedWorkshopRowsForMonth(
  client: Client,
  month: string,
  mode: SubmittedWorkshopQueryMode = "submitted-only",
) {
  const { count, error } = await buildSubmittedWorkshopsExportQuery(client, month, mode, {
    head: true,
  });
  return { count: count ?? 0, error };
}

export async function listSubmittedWorkshopRowsPage(
  client: Client,
  month: string,
  offset: number,
  pageSize: number,
  mode: SubmittedWorkshopQueryMode = "submitted-only",
) {
  const end = offset + pageSize - 1;
  return buildSubmittedWorkshopsExportQuery(client, month, mode).range(offset, end);
}

export async function listAllSubmittedWorkshopRowsForMonth(
  client: Client,
  month: string,
  options: {
    pageSize?: number;
    mode?: SubmittedWorkshopQueryMode;
    expectedCount?: number;
  } = {},
) {
  const pageSize = options.pageSize ?? WORKSHOP_EXPORT_PAGE_SIZE;
  const mode = options.mode ?? "submitted-only";
  const { count, error: countError } = await countSubmittedWorkshopRowsForMonth(
    client,
    month,
    mode,
  );
  if (countError) {
    return { rows: [] as SubmittedWorkshopExportRow[], count: 0, error: countError, mismatch: false };
  }

  const expected = options.expectedCount ?? count;
  const rows: SubmittedWorkshopExportRow[] = [];
  for (let offset = 0; offset < count; offset += pageSize) {
    const { data, error } = await listSubmittedWorkshopRowsPage(client, month, offset, pageSize, mode);
    if (error) {
      return { rows: [], count, error, mismatch: false };
    }
    rows.push(...((data ?? []) as SubmittedWorkshopExportRow[]));
  }

  return {
    rows,
    count,
    error: null,
    mismatch: rows.length !== expected,
  };
}

export async function listMonthlyReportsForExportMonth(client: Client, month: string) {
  return client
    .from("monthly_reports")
    .select("id, trainer_id, month, kind, status, submitted_at")
    .eq("month", month);
}

export async function fetchFacilitiesNames(
  client: Client,
  facilityIds: string[],
) {
  if (facilityIds.length === 0) {
    return { data: [] as { id: string; name: string | null }[], error: null };
  }
  return client.from("facilities").select("id, name").in("id", facilityIds);
}