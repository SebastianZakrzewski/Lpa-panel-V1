import {
  assertSubmittedWorkshopReportContext,
  companyNameForExport,
  escapeWorkbookText,
  mapOrganizerToModel,
} from "@/features/admin/domain/admin-export-workbook";
import type { SubmittedWorkshopExportRow } from "@/features/admin/repositories/admin-export-read-repository";

export type WorkshopExportDomainRow = {
  workshopId: string;
  companyName: string;
  facilityName: string;
  deliveryDate: string | null;
  model: ReturnType<typeof mapOrganizerToModel>;
  children: number | null;
  teachingPeriods: number | null;
  frozenGrosz: number | null;
};

export function mapWorkshopRowForExport(
  row: SubmittedWorkshopExportRow,
  reportMonth: string,
): WorkshopExportDomainRow {
  const embed = row.trainers.monthly_reports[0];
  if (!embed) {
    throw new Error("export: missing monthly_reports embed");
  }
  assertSubmittedWorkshopReportContext(
    {
      status: embed.status,
      kind: embed.kind,
      month: embed.month,
      trainerId: embed.trainer_id,
    },
    reportMonth,
  );

  return {
    workshopId: row.id,
    companyName: companyNameForExport(row.trainers.company_name),
    facilityName: escapeWorkbookText(row.facilities?.name?.trim() ?? ""),
    deliveryDate: row.delivery_date,
    model: mapOrganizerToModel(row.organizer, row.own_pricing),
    children: row.children,
    teachingPeriods: row.teaching_periods,
    frozenGrosz: row.frozen_amount_grosz,
  };
}