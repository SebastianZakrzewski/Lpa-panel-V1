import {
  classifyMonths,
  type ClassifiedMonth,
} from "@/features/report/domain/classify-months";
import { fetchTrainerReportingWindow } from "@/features/report/repositories/monthly-reports-repository";
import { getRequestServerSupabaseClient } from "@/lib/supabase/request-client";
import type { createServerSupabaseClient } from "@/lib/supabase/server";

type LpaClient = Awaited<ReturnType<typeof createServerSupabaseClient>>;

export type TrainerMonthlyReportClassifyRow = {
  month: string;
  submitted_at: string | null;
};

export async function classifyTrainerMonthsFromReportRows(
  trainerId: string,
  reportRows: TrainerMonthlyReportClassifyRow[],
  client?: LpaClient,
): Promise<ClassifiedMonth[]> {
  const supabase = client ?? (await getRequestServerSupabaseClient());
  const [{ data: trainer }, { data: config }] = await Promise.all([
    fetchTrainerReportingWindow(supabase, trainerId),
    supabase
      .from("app_config")
      .select("reporting_deadline_day, reporting_start_month")
      .eq("id", true)
      .maybeSingle(),
  ]);

  const deadlineDay = config?.reporting_deadline_day ?? 5;
  const reportingStartMonth = config?.reporting_start_month ?? "2026-01-01";

  return classifyMonths({
    firstReportingMonth: trainer?.first_reporting_month ?? null,
    finalReportingMonth: trainer?.final_reporting_month ?? null,
    reportingStartMonth,
    deadlineDay,
    now: new Date(),
    reports: reportRows.map((row) => ({
      month: row.month,
      submittedAt: row.submitted_at ? new Date(row.submitted_at) : null,
    })),
  });
}

export async function classifyTrainerMonths(trainerId: string): Promise<ClassifiedMonth[]> {
  const supabase = await getRequestServerSupabaseClient();
  const { data: reports } = await supabase
    .from("monthly_reports")
    .select("month, submitted_at")
    .eq("trainer_id", trainerId);

  return classifyTrainerMonthsFromReportRows(trainerId, reports ?? [], supabase);
}

export async function classifyTrainerMonth(
  trainerId: string,
  month: string,
): Promise<ClassifiedMonth | null> {
  const all = await classifyTrainerMonths(trainerId);
  return all.find((entry) => entry.month === month) ?? null;
}