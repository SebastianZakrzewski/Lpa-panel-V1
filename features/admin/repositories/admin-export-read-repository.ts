import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

import { WORKSHOP_EXPORT_PAGE_SIZE } from "@/features/admin/domain/admin-export-workbook";

type Client = SupabaseClient<Database, "lpa">;

const WORKSHOP_EXPORT_SELECT = `
  id,
  trainer_id,
  facility_id,
  organizer,
  own_pricing,
  children,
  teaching_periods,
  delivery_date,
  delivery_end_date,
  frozen_amount_grosz,
  funding_source_code,
  funding_description,
  foundation_order_number,
  group_count,
  classes,
  age_from,
  age_to,
  co_trainer_text,
  course_text,
  trainers!inner (
    company_name,
    first_name,
    last_name,
    email,
    settlement_kind,
    created_at,
    monthly_reports!inner (
      status,
      kind,
      month,
      trainer_id,
      declaration_at
    )
  ),
  facilities (
    name,
    kind,
    city,
    postal_code,
    voivodeship_code,
    county_code,
    rspo,
    website,
    contact_person,
    contact_position,
    phone,
    email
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
  delivery_date: string | null;
  delivery_end_date: string | null;
  frozen_amount_grosz: number | null;
  funding_source_code: string | null;
  funding_description: string | null;
  foundation_order_number: string | null;
  group_count: number | null;
  classes: string | null;
  age_from: number | null;
  age_to: number | null;
  co_trainer_text: string | null;
  course_text: string | null;
  trainers: {
    company_name: string | null;
    first_name: string;
    last_name: string;
    email: string | null;
    settlement_kind: string | null;
    created_at: string;
    monthly_reports: Array<{
      status: string;
      kind: string;
      month: string;
      trainer_id: string;
      declaration_at: string | null;
    }>;
  };
  facilities: {
    name: string | null;
    kind: string | null;
    city: string | null;
    postal_code: string | null;
    voivodeship_code: string | null;
    county_code: string | null;
    rspo: string | null;
    website: string | null;
    contact_person: string | null;
    contact_position: string | null;
    phone: string | null;
    email: string | null;
  } | null;
};

type QueryOptions = {
  head?: boolean;
};

/** Shared PostgREST builder for count and paged list (architect delta INV-7a–b). */
export function buildSubmittedWorkshopsExportQuery(
  client: Client,
  month: string,
  options: QueryOptions = {},
) {
  return client
    .from("workshops")
    .select(WORKSHOP_EXPORT_SELECT, { count: "exact", head: options.head ?? false })
    .eq("report_month", month)
    .eq("trainers.monthly_reports.month", month)
    .eq("trainers.monthly_reports.status", "submitted")
    .eq("trainers.monthly_reports.kind", "workshops")
    .order("delivery_date", { ascending: true })
    .order("id", { ascending: true });
}

export async function countSubmittedWorkshopRowsForMonth(client: Client, month: string) {
  const { count, error } = await buildSubmittedWorkshopsExportQuery(client, month, {
    head: true,
  });
  return { count: count ?? 0, error };
}

export async function listSubmittedWorkshopRowsPage(
  client: Client,
  month: string,
  offset: number,
  pageSize: number,
) {
  const end = offset + pageSize - 1;
  return buildSubmittedWorkshopsExportQuery(client, month).range(offset, end);
}

export async function listAllSubmittedWorkshopRowsForMonth(
  client: Client,
  month: string,
  options: {
    pageSize?: number;
    expectedCount?: number;
  } = {},
) {
  const pageSize = options.pageSize ?? WORKSHOP_EXPORT_PAGE_SIZE;
  const { count, error: countError } = await countSubmittedWorkshopRowsForMonth(client, month);
  if (countError) {
    return { rows: [] as SubmittedWorkshopExportRow[], count: 0, error: countError, mismatch: false };
  }

  const expected = options.expectedCount ?? count;
  const rows: SubmittedWorkshopExportRow[] = [];
  for (let offset = 0; offset < count; offset += pageSize) {
    const { data, error } = await listSubmittedWorkshopRowsPage(client, month, offset, pageSize);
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