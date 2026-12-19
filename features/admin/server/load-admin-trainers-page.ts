import {
  listAdminTrainersOrdered,
  listMonthlyReportsForTrainers,
} from "@/features/admin/repositories/admin-matrix-repository";
import { listAllSubmittedWorkshopRowsForMonth } from "@/features/admin/repositories/admin-export-read-repository";
import {
  buildMatrixTrainerRow,
  classifyTrainerMonthsForMatrix,
  type MatrixTrainerRowView,
} from "@/features/admin/server/build-trainer-matrix-row";
import { buildLicenceLabelByTrainerForMonth } from "@/features/admin/server/build-trainer-licence-labels";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AdminTrainersPageData =
  | { ok: true; trainers: MatrixTrainerRowView[] }
  | { ok: false; reason: "read-error" };

export async function loadAdminTrainersPage(input: {
  selectedMonth: string;
  now?: Date;
}): Promise<AdminTrainersPageData> {
  const supabase = await createServerSupabaseClient();
  const now = input.now ?? new Date();
  const columnMonths = [input.selectedMonth];

  const [{ data: config, error: configError }, trainersResult] = await Promise.all([
    supabase
      .from("app_config")
      .select("reporting_deadline_day, reporting_start_month")
      .eq("id", true)
      .maybeSingle(),
    listAdminTrainersOrdered(supabase),
  ]);

  if (configError || trainersResult.error) {
    return { ok: false, reason: "read-error" };
  }

  const trainers = trainersResult.data ?? [];
  const trainerIds = trainers.map((row) => row.id);
  const [{ data: reportRows, error: reportError }, workshopBundle] = await Promise.all([
    listMonthlyReportsForTrainers(supabase, trainerIds),
    listAllSubmittedWorkshopRowsForMonth(supabase, input.selectedMonth),
  ]);
  if (reportError || workshopBundle.error) {
    return { ok: false, reason: "read-error" };
  }
  if (workshopBundle.mismatch) {
    return { ok: false, reason: "read-error" };
  }

  const reportsByTrainer = new Map<string, typeof reportRows>();
  for (const report of reportRows ?? []) {
    const bucket = reportsByTrainer.get(report.trainer_id) ?? [];
    bucket.push(report);
    reportsByTrainer.set(report.trainer_id, bucket);
  }

  const deadlineDay = config?.reporting_deadline_day ?? 5;
  const reportingStartMonth = config?.reporting_start_month ?? "2026-01-01";

  const reportForSelectedMonth = new Map<
    string,
    { kind: string; status: string } | undefined
  >();
  for (const row of reportRows ?? []) {
    if (row.month === input.selectedMonth) {
      reportForSelectedMonth.set(row.trainer_id, { kind: row.kind, status: row.status });
    }
  }

  const licenceByTrainer = buildLicenceLabelByTrainerForMonth({
    month: input.selectedMonth,
    trainerIds,
    workshopRows: workshopBundle.rows,
    reportByTrainerId: reportForSelectedMonth,
  });

  const trainerViews = trainers.map((trainer) => {
    const trainerReports = reportsByTrainer.get(trainer.id) ?? [];
    const timingByMonth = classifyTrainerMonthsForMatrix({
      trainer,
      reportingStartMonth,
      deadlineDay,
      now,
      reports: trainerReports.map((row) => ({
        month: row.month,
        submittedAt: row.submitted_at ? new Date(row.submitted_at) : null,
      })),
    });

    const reportsByMonth = new Map(
      trainerReports.map((row) => [
        row.month,
        {
          id: row.id,
          kind: row.kind as "workshops" | "zero",
          status: row.status as "open" | "submitted",
        },
      ]),
    );

    const licenceLabel = licenceByTrainer.get(trainer.id);
    return buildMatrixTrainerRow({
      trainer,
      columnMonths,
      timingByMonth,
      reportsByMonth,
      licenceLabelByMonth: licenceLabel
        ? new Map([[input.selectedMonth, licenceLabel]])
        : undefined,
    });
  });

  return { ok: true, trainers: trainerViews };
}