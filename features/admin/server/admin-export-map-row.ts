import {
  assertSubmittedWorkshopReportContext,
  countyLabelForExport,
  declarationCellsForExport,
  dictionaryLabel,
  fundingDescriptionForExport,
  foundationOrderNumberForExport,
  mapOrganizerToModel,
  optionalExportNumber,
  optionalExportText,
} from "@/features/admin/domain/admin-export-workbook";
import { trainerAdminDisplayNameForExport } from "@/features/admin/domain/trainer-admin-display-name";
import type { WorkshopExportDictionaryMaps } from "@/features/admin/repositories/admin-export-dictionaries";
import type { SubmittedWorkshopExportRow } from "@/features/admin/repositories/admin-export-read-repository";
import type { WorkshopModelKey } from "@/features/report/domain/workshop-report";

export type WorkshopSummaryAggregateRow = {
  model: WorkshopModelKey;
  children: number | null;
  teachingPeriods: number | null;
  frozenGrosz: number | null;
};

export function mapWorkshopRowForSummaryAggregate(
  row: SubmittedWorkshopExportRow,
  reportMonth: string,
): WorkshopSummaryAggregateRow {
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
    model: mapOrganizerToModel(row.organizer, row.own_pricing),
    children: row.children,
    teachingPeriods: row.teaching_periods,
    frozenGrosz: row.frozen_amount_grosz,
  };
}

export type WorkshopExportDomainRow = {
  workshopId: string;
  companyName: string;
  facilityName: string;
  deliveryDate: string | null;
  deliveryEndDate: string | null;
  model: WorkshopModelKey;
  children: number | null;
  teachingPeriods: number | null;
  frozenGrosz: number | null;
  fundingSourceLabel: string;
  fundingDescription: string;
  foundationOrderNumber: string;
  groupCount: number | "";
  classes: string;
  ageFrom: number | "";
  ageTo: number | "";
  coTrainerText: string;
  courseText: string;
  declarationStatement: string;
  declarationWho: string;
  declarationWhen: Date | "";
  facilityKindLabel: string;
  facilityCity: string;
  facilityPostalCode: string;
  facilityVoivodeshipLabel: string;
  facilityCountyLabel: string;
  facilityRspo: string;
  facilityWebsite: string;
  facilityContactPerson: string;
  facilityContactPosition: string;
  facilityPhone: string;
  facilityEmail: string;
};

export function mapWorkshopRowForExport(
  row: SubmittedWorkshopExportRow,
  reportMonth: string,
  dictionaries: WorkshopExportDictionaryMaps,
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

  const model = mapOrganizerToModel(row.organizer, row.own_pricing);
  const companyName = trainerAdminDisplayNameForExport({
    settlementKind: row.trainers.settlement_kind,
    firstName: row.trainers.first_name,
    lastName: row.trainers.last_name,
    companyName: row.trainers.company_name,
    email: row.trainers.email,
  });
  const facility = row.facilities;
  const declaration = declarationCellsForExport(embed.declaration_at, companyName);

  return {
    workshopId: row.id,
    companyName,
    facilityName: optionalExportText(facility?.name),
    deliveryDate: row.delivery_date,
    deliveryEndDate: row.delivery_end_date,
    model,
    children: row.children,
    teachingPeriods: row.teaching_periods,
    frozenGrosz: row.frozen_amount_grosz,
    fundingSourceLabel: dictionaryLabel(
      dictionaries.fundingSourceByCode,
      row.funding_source_code,
    ),
    fundingDescription: fundingDescriptionForExport(
      row.funding_description,
      row.funding_source_code,
    ),
    foundationOrderNumber: foundationOrderNumberForExport(
      row.foundation_order_number,
      model,
    ),
    groupCount: optionalExportNumber(row.group_count),
    classes: optionalExportText(row.classes),
    ageFrom: optionalExportNumber(row.age_from),
    ageTo: optionalExportNumber(row.age_to),
    coTrainerText: optionalExportText(row.co_trainer_text),
    courseText: optionalExportText(row.course_text),
    declarationStatement: declaration.statement,
    declarationWho: declaration.who,
    declarationWhen: declaration.when,
    facilityKindLabel: dictionaryLabel(dictionaries.facilityKindByCode, facility?.kind),
    facilityCity: optionalExportText(facility?.city),
    facilityPostalCode: optionalExportText(facility?.postal_code),
    facilityVoivodeshipLabel: dictionaryLabel(
      dictionaries.voivodeshipByCode,
      facility?.voivodeship_code,
    ),
    facilityCountyLabel: countyLabelForExport(
      dictionaries.countyByKey,
      facility?.voivodeship_code,
      facility?.county_code,
    ),
    facilityRspo: optionalExportText(facility?.rspo),
    facilityWebsite: optionalExportText(facility?.website),
    facilityContactPerson: optionalExportText(facility?.contact_person),
    facilityContactPosition: optionalExportText(facility?.contact_position),
    facilityPhone: optionalExportText(facility?.phone),
    facilityEmail: optionalExportText(facility?.email),
  };
}