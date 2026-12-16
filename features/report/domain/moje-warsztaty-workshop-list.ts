import {
  listStatusChipLabel,
  reportStageFromStatus,
  type ReportStage,
} from "@/features/report/domain/moje-warsztaty-months";
import { formatWorkshopDate } from "@/features/report/domain/workshop-report";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { parseMonthStart } from "@/lib/dates/warsaw";

export type TrainerWorkshopListRowInput = {
  id: string;
  reportMonth: string;
  facilityId: string | null;
  facilityName: string;
  deliveryDate: string | null;
  deliveryEndDate: string | null;
  reportStatus: string | undefined;
};

export type TrainerWorkshopListRowView = {
  id: string;
  reportMonth: string;
  reportMonthLabel: string;
  facilityName: string;
  dateFromLabel: string;
  dateToLabel: string;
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
  return {
    id: row.id,
    reportMonth: row.reportMonth,
    reportMonthLabel: formatPolishMonthTitle(row.reportMonth),
    facilityName: row.facilityName,
    dateFromLabel: formatWorkshopDate(row.deliveryDate),
    dateToLabel: formatWorkshopDate(row.deliveryEndDate),
    statusLabel: listStatusChipLabel(stage),
    statusStage: stage,
    editorMonthYm: row.reportMonth.slice(0, 7),
  };
}