import {
  classifyMonths,
  type ClassifiedMonth,
} from "@/features/report/domain/classify-months";
import { classifierNow } from "@/features/report/server/classifier-now";
import { fetchTrainerReportingWindow } from "@/features/report/repositories/monthly-reports-repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function classifyTrainerMonths(trainerId: string): Promise<ClassifiedMonth[]> {
  const supabase = await createServerSupabaseClient();
  const [{ data: trainer }, { data: config }, { data: reports }] = await Promise.all([
    fetchTrainerReportingWindow(supabase, trainerId),
    supabase
      .from("app_config")
      .select("reporting_deadline_day, reporting_start_month")
      .eq("id", true)
      .maybeSingle(),
    supabase.from("monthly_reports").select("month, submitted_at").eq("trainer_id", trainerId),
  ]);

  const deadlineDay = config?.reporting_deadline_day ?? 5;
  const reportingStartMonth = config?.reporting_start_month ?? "2026-01-01";

  return classifyMonths({
    firstReportingMonth: trainer?.first_reporting_month ?? null,
    finalReportingMonth: trainer?.final_reporting_month ?? null,
    reportingStartMonth,
    deadlineDay,
    now: classifierNow(),
    reports: (reports ?? []).map((row) => ({
      month: row.month,
      submittedAt: row.submitted_at ? new Date(row.submitted_at) : null,
    })),
  });
}

export async function classifyTrainerMonth(
  trainerId: string,
  month: string,
): Promise<ClassifiedMonth | null> {
  const all = await classifyTrainerMonths(trainerId);
  return all.find((entry) => entry.month === month) ?? null;
}