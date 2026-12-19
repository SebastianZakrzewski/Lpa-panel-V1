import ExcelJS from "exceljs";
import { PassThrough } from "node:stream";

import {
  FEE_NUM_FMT,
  aggregateSummarySums,
  mapOrganizerToModel,
  stageForExportSummary,
  summaryStatusLabel,
  trainerIdsInSummaryScope,
} from "@/features/admin/domain/admin-export-workbook";
import type { WorkshopModelKey } from "@/features/report/domain/workshop-report";
import {
  listAdminTrainersOrdered,
  listMonthlyReportsForTrainers,
} from "@/features/admin/repositories/admin-matrix-repository";
import {
  listAllSubmittedWorkshopRowsForMonth,
  listMonthlyReportsForExportMonth,
} from "@/features/admin/repositories/admin-export-read-repository";
import { trainerAdminDisplayNameForExport } from "@/features/admin/domain/trainer-admin-display-name";
import { mapWorkshopRowForSummaryAggregate } from "@/features/admin/server/admin-export-map-row";
import type { createServerSupabaseClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createServerSupabaseClient>>;

const HEADERS = [
  "Firma",
  "Godziny KF",
  "Dzieci (odpłatnie)",
  "Licencja",
  "Dzieci (nieodpłatnie)",
  "Status",
];

export type SummaryExportBuildResult =
  | { ok: true; stream: PassThrough; rowCount: number }
  | {
      ok: false;
      reason: "read-error" | "page_mismatch" | "builder-error";
      rowCount: number;
    };

export async function buildAdminSummaryExportStream(
  client: Client,
  month: string,
  config: { reportingStartMonth: string; deadlineDay: number },
  now: Date = new Date(),
): Promise<SummaryExportBuildResult> {
  const { data: trainers, error: trainersError } = await listAdminTrainersOrdered(client);
  if (trainersError) {
    return { ok: false, reason: "read-error", rowCount: 0 };
  }

  const trainerIds = (trainers ?? []).map((row) => row.id);
  const [{ data: allReports, error: allReportsError }, { data: monthReports, error: reportsError }, workshopBundle] =
    await Promise.all([
      listMonthlyReportsForTrainers(client, trainerIds),
      listMonthlyReportsForExportMonth(client, month),
      listAllSubmittedWorkshopRowsForMonth(client, month),
    ]);

  if (allReportsError || reportsError || workshopBundle.error) {
    return { ok: false, reason: "read-error", rowCount: 0 };
  }

  if (workshopBundle.mismatch) {
    return { ok: false, reason: "page_mismatch", rowCount: 0 };
  }

  const workshopsByTrainer = new Map<
    string,
    Array<{
      model: WorkshopModelKey;
      children: number | null;
      teachingPeriods: number | null;
      frozenGrosz: number | null;
    }>
  >();

  try {
    for (const raw of workshopBundle.rows) {
      const mapped = mapWorkshopRowForSummaryAggregate(raw, month);
      const list = workshopsByTrainer.get(raw.trainer_id) ?? [];
      list.push({
        model: mapped.model,
        children: mapped.children,
        teachingPeriods: mapped.teachingPeriods,
        frozenGrosz: mapped.frozenGrosz,
      });
      workshopsByTrainer.set(raw.trainer_id, list);
    }
  } catch {
    return { ok: false, reason: "builder-error", rowCount: 0 };
  }

  const reportsByTrainer = new Map<string, Array<{ month: string; submittedAt: Date | null }>>();
  const reportByTrainerMonth = new Map<string, { kind: string; status: string }>();
  for (const report of allReports ?? []) {
    const classifyRows = reportsByTrainer.get(report.trainer_id) ?? [];
    classifyRows.push({
      month: report.month,
      submittedAt: report.submitted_at ? new Date(report.submitted_at) : null,
    });
    reportsByTrainer.set(report.trainer_id, classifyRows);
  }
  for (const report of monthReports ?? []) {
    reportByTrainerMonth.set(`${report.trainer_id}:${report.month}`, {
      kind: report.kind,
      status: report.status,
    });
  }

  const trainerScope = trainerIdsInSummaryScope({
    month,
    trainers: (trainers ?? []).map((row) => ({
      id: row.id,
      firstReportingMonth: row.first_reporting_month,
    })),
    reportsByTrainerId: reportsByTrainer,
    reportingStartMonth: config.reportingStartMonth,
    deadlineDay: config.deadlineDay,
    now,
  });

  const trainerById = new Map((trainers ?? []).map((row) => [row.id, row]));
  const orderedScope = [...trainerScope].sort((left, right) => {
    const a = trainerById.get(left);
    const b = trainerById.get(right);
    const createdDiff = (b?.created_at ?? "").localeCompare(a?.created_at ?? "");
    if (createdDiff !== 0) {
      return createdDiff;
    }
    return right.localeCompare(left);
  });

  const stream = new PassThrough();
  const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({ stream, useStyles: true });
  const sheet = workbook.addWorksheet("Zestawienie");
  sheet.addRow(HEADERS).commit();

  let written = 0;
  try {
    for (const trainerId of orderedScope) {
      const trainer = trainerById.get(trainerId);
      const report = reportByTrainerMonth.get(`${trainerId}:${month}`) ?? null;
      const stage = stageForExportSummary(report);
      const workshops = workshopsByTrainer.get(trainerId) ?? [];
      const sums = aggregateSummarySums(workshops, stage);
      const row = sheet.addRow([
        trainerAdminDisplayNameForExport({
          settlementKind: trainer?.settlement_kind ?? null,
          firstName: trainer?.first_name ?? null,
          lastName: trainer?.last_name ?? null,
          companyName: trainer?.company_name ?? null,
          email: trainer?.email ?? null,
        }),
        sums.kfHours,
        sums.paidChildren,
        sums.licenceSum,
        sums.unpaidChildren,
        summaryStatusLabel(stage),
      ]);
      const licenceCell = row.getCell(4);
      if (typeof licenceCell.value === "number") {
        licenceCell.numFmt = FEE_NUM_FMT;
      }
      row.commit();
      written += 1;
    }
    await workbook.commit();
    return { ok: true, stream, rowCount: written };
  } catch {
    stream.destroy();
    return { ok: false, reason: "builder-error", rowCount: written };
  }
}