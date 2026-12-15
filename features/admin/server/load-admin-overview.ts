import {
  countAdminTrainers,
  listAdminTrainersOrdered,
  listMonthlyReportsForTrainers,
} from "@/features/admin/repositories/admin-matrix-repository";
import type { MatrixReportStage } from "@/features/admin/domain/matrix-month-cell";
import { stageFromReport } from "@/features/admin/domain/matrix-month-cell";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AdminOverviewCounts = {
  szkic: number;
  zlozony: number;
  brak: number;
};

export type AdminOverviewData =
  | { ok: true; selectedMonth: string; counts: AdminOverviewCounts }
  | { ok: false; reason: "read-error" };

function stageForMonth(
  reports: Array<{ month: string; kind: string; status: string }>,
  month: string,
): MatrixReportStage {
  const report = reports.find((row) => row.month === month);
  if (!report) {
    return "missing";
  }
  return stageFromReport({
    id: "",
    kind: report.kind as "workshops" | "zero",
    status: report.status as "open" | "submitted",
  });
}

export async function loadAdminOverview(selectedMonth: string): Promise<AdminOverviewData> {
  const supabase = await createServerSupabaseClient();
  const { count, error: countError } = await countAdminTrainers(supabase);
  if (countError || count === null) {
    return { ok: false, reason: "read-error" };
  }

  const { data: trainers, error: trainersError } = await listAdminTrainersOrdered(supabase);
  if (trainersError) {
    return { ok: false, reason: "read-error" };
  }

  const trainerIds = (trainers ?? []).map((row) => row.id);
  const { data: reports, error: reportError } = await listMonthlyReportsForTrainers(
    supabase,
    trainerIds,
  );
  if (reportError) {
    return { ok: false, reason: "read-error" };
  }

  const reportsByTrainer = new Map<string, typeof reports>();
  for (const report of reports ?? []) {
    const list = reportsByTrainer.get(report.trainer_id) ?? [];
    list.push(report);
    reportsByTrainer.set(report.trainer_id, list);
  }

  let szkic = 0;
  let zlozony = 0;
  let brak = 0;

  for (const trainer of trainers ?? []) {
    if (!trainer.first_reporting_month) {
      continue;
    }
    const trainerReports = reportsByTrainer.get(trainer.id) ?? [];
    const stage = stageForMonth(trainerReports, selectedMonth);
    if (stage === "open") {
      szkic += 1;
    } else if (stage === "submitted") {
      zlozony += 1;
    } else {
      brak += 1;
    }
  }

  return {
    ok: true,
    selectedMonth,
    counts: { szkic, zlozony, brak },
  };
}
