import {
  listStatusChipLabel,
  reportStageFromStatus,
  type ReportStage,
} from "@/features/report/domain/moje-warsztaty-months";
import {
  formatWorkshopTerminRange,
  mapOrganizerToModel,
  MODEL_SELECT_LABELS,
  type WorkshopModelKey,
} from "@/features/report/domain/workshop-report";
import { parseMonthStart } from "@/lib/dates/warsaw";

export type TrainerWorkshopListRowInput = {
  id: string;
  reportMonth: string;
  facilityId: string | null;
  facilityName: string;
  deliveryDate: string | null;
  deliveryEndDate: string | null;
  organizer: string | null;
  ownPricing: string | null;
  reportStatus: string | undefined;
};

export type TrainerWorkshopListRowView = {
  id: string;
  reportMonth: string;
  facilityName: string;
  terminLabel: string;
  modelLabel: string;
  modelKey: WorkshopModelKey;
  statusLabel: string;
  statusStage: ReportStage;
  editorMonthYm: string;
};

export function filterWorkshopListRows(
  rows: readonly TrainerWorkshopListRowInput[],
  year: number,
  facilityId: string | null,
): TrainerWorkshopListRowInput[] {
  return rows.filter((row) => {
    const rowYear = parseMonthStart(row.reportMonth).year;
    if (rowYear !== year) {
      return false;
    }
    if (facilityId && row.facilityId !== facilityId) {
      return false;
    }
    return true;
  });
}

export function mapWorkshopListRow(row: TrainerWorkshopListRowInput): TrainerWorkshopListRowView {
  const stage = reportStageFromStatus(row.reportStatus);
  const modelKey = mapOrganizerToModel(row.organizer, row.ownPricing);
  return {
    id: row.id,
    reportMonth: row.reportMonth,
    facilityName: row.facilityName,
    terminLabel: formatWorkshopTerminRange(row.deliveryDate, row.deliveryEndDate),
    modelLabel: MODEL_SELECT_LABELS[modelKey],
    modelKey,
    statusLabel: listStatusChipLabel(stage),
    statusStage: stage,
    editorMonthYm: row.reportMonth.slice(0, 7),
  };
}