import { formatAdminLicenceCellLabel } from "@/features/admin/domain/admin-licence-display";
import type { SubmittedWorkshopExportRow } from "@/features/admin/repositories/admin-export-read-repository";
import { mapWorkshopRowForSummaryAggregate } from "@/features/admin/server/admin-export-map-row";
import type { WorkshopModelKey } from "@/features/report/domain/workshop-report";

type SummaryWorkshop = {
  model: WorkshopModelKey;
  children: number | null;
  teachingPeriods: number | null;
  frozenGrosz: number | null;
};

function workshopsByTrainerFromExportRows(
  rows: SubmittedWorkshopExportRow[],
  month: string,
): Map<string, SummaryWorkshop[]> {
  const map = new Map<string, SummaryWorkshop[]>();
  for (const raw of rows) {
    const mapped = mapWorkshopRowForSummaryAggregate(raw, month);
    const list = map.get(raw.trainer_id) ?? [];
    list.push(mapped);
    map.set(raw.trainer_id, list);
  }
  return map;
}

/** One batched workshop read → per-trainer licence label for a month (summary export rules). */
export function buildLicenceLabelByTrainerForMonth(input: {
  month: string;
  trainerIds: string[];
  workshopRows: SubmittedWorkshopExportRow[];
  reportByTrainerId: Map<string, { kind: string; status: string } | undefined>;
}): Map<string, string> {
  const workshopsByTrainer = workshopsByTrainerFromExportRows(
    input.workshopRows,
    input.month,
  );
  const labels = new Map<string, string>();
  for (const trainerId of input.trainerIds) {
    const report = input.reportByTrainerId.get(trainerId);
    const workshops = workshopsByTrainer.get(trainerId) ?? [];
    labels.set(
      trainerId,
      formatAdminLicenceCellLabel(report, workshops),
    );
  }
  return labels;
}

/** Licence labels for each month column on the matrix (workshop rows may span one month query per loader). */
export function buildLicenceLabelByTrainerAndMonth(input: {
  month: string;
  trainerIds: string[];
  workshopRows: SubmittedWorkshopExportRow[];
  reportByTrainerAndMonth: Map<string, { kind: string; status: string } | undefined>;
}): Map<string, string> {
  return buildLicenceLabelByTrainerForMonth({
    month: input.month,
    trainerIds: input.trainerIds,
    workshopRows: input.workshopRows,
    reportByTrainerId: input.reportByTrainerAndMonth,
  });
}