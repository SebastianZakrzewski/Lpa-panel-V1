import {
  listStatusChipLabel,
  reportStageFromStatus,
  type ReportStage,
} from "@/features/report/domain/moje-warsztaty-months";
import {
  formatWorkshopTerminRange,
  mapOrganizerToModel,
  MODEL_SELECT_LABELS,
  modelRequiresFile,
  type WorkshopModelKey,
} from "@/features/report/domain/workshop-report";
import { openReportForMonthButtonLabel } from "@/features/report/domain/report-messages";
import { polishPlural } from "@/features/report/domain/moje-warsztaty-months";

export type WorkshopDetailInput = {
  id: string;
  reportMonth: string;
  facilityName: string;
  deliveryDate: string | null;
  deliveryEndDate: string | null;
  organizer: string | null;
  ownPricing: string | null;
  children: number | null;
  reportStatus: string | undefined;
  hasConfirmationFile: boolean;
};

export type WorkshopDetailView = {
  id: string;
  terminLabel: string;
  facilityName: string;
  modelLabel: string;
  participantsLabel: string;
  confirmationLabel: string;
  statusLabel: string;
  statusStage: ReportStage;
  reportMonthYm: string;
  openReportLabel: string;
  modelKey: WorkshopModelKey;
};

export function workshopConfirmationLabel(
  model: WorkshopModelKey,
  hasFile: boolean,
): string {
  if (!modelRequiresFile(model)) {
    return "Nie dotyczy (zlecenie KF)";
  }
  return hasFile ? "Załączone" : "Brak pliku";
}

export function formatParticipantsLabel(children: number | null): string {
  if (children === null || children === undefined) {
    return "—";
  }
  return `${children} ${polishPlural(children, "dziecko", "dzieci", "dzieci")}`;
}

export function mapWorkshopDetail(row: WorkshopDetailInput): WorkshopDetailView {
  const modelKey = mapOrganizerToModel(row.organizer, row.ownPricing);
  const stage = reportStageFromStatus(row.reportStatus);
  return {
    id: row.id,
    terminLabel: formatWorkshopTerminRange(row.deliveryDate, row.deliveryEndDate),
    facilityName: row.facilityName,
    modelLabel: MODEL_SELECT_LABELS[modelKey],
    participantsLabel: formatParticipantsLabel(row.children),
    confirmationLabel: workshopConfirmationLabel(modelKey, row.hasConfirmationFile),
    statusLabel: listStatusChipLabel(stage),
    statusStage: stage,
    reportMonthYm: row.reportMonth.slice(0, 7),
    openReportLabel: openReportForMonthButtonLabel(row.reportMonth),
    modelKey,
  };
}