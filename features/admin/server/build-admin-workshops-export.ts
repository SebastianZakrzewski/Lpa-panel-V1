import ExcelJS from "exceljs";
import { PassThrough } from "node:stream";

import {
  WORKSHOP_EXPORT_CAP,
  WORKSHOP_EXPORT_PAGE_SIZE,
  WORKSHOP_DATE_NUM_FMT,
  FEE_NUM_FMT,
  DECLARATION_AT_NUM_FMT,
  WORKSHOP_EXPORT_HEADERS,
  WORKSHOP_EXPORT_DATE_COLUMN_INDEXES,
  WORKSHOP_EXPORT_FEE_COLUMN_INDEX,
  deliveryDateCellValue,
  escapeWorkbookText,
  frozenGroszToFeeCell,
  modelLabelForExport,
  workshopHoursForExport,
} from "@/features/admin/domain/admin-export-workbook";
import { loadWorkshopExportDictionaries } from "@/features/admin/repositories/admin-export-dictionaries";
import {
  countSubmittedWorkshopRowsForMonth,
  listSubmittedWorkshopRowsPage,
} from "@/features/admin/repositories/admin-export-read-repository";
import {
  mapWorkshopRowForExport,
  type WorkshopExportDomainRow,
} from "@/features/admin/server/admin-export-map-row";
import type { createServerSupabaseClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createServerSupabaseClient>>;

export type WorkshopsExportBuildResult =
  | { ok: true; stream: PassThrough; rowCount: number }
  | {
      ok: false;
      reason: "cap_exceeded" | "read-error" | "page_mismatch" | "builder-error";
      rowCount: number;
    };

function dateCellValue(isoDate: string | null): Date | "" {
  if (!isoDate) {
    return "";
  }
  return deliveryDateCellValue(isoDate.slice(0, 10));
}

export function workshopExportRowValues(mapped: WorkshopExportDomainRow): unknown[] {
  return [
    mapped.companyName,
    mapped.facilityName,
    dateCellValue(mapped.deliveryDate),
    escapeWorkbookText(modelLabelForExport(mapped.model)),
    mapped.children ?? "",
    workshopHoursForExport(mapped.teachingPeriods),
    frozenGroszToFeeCell(mapped.frozenGrosz, mapped.model),
    dateCellValue(mapped.deliveryDate),
    dateCellValue(mapped.deliveryEndDate),
    mapped.fundingSourceLabel,
    mapped.fundingDescription,
    mapped.foundationOrderNumber,
    mapped.groupCount,
    mapped.classes,
    mapped.ageFrom,
    mapped.ageTo,
    mapped.coTrainerText,
    mapped.courseText,
    mapped.declarationStatement,
    mapped.declarationWho,
    mapped.declarationWhen,
    mapped.facilityKindLabel,
    mapped.facilityCity,
    mapped.facilityPostalCode,
    mapped.facilityVoivodeshipLabel,
    mapped.facilityCountyLabel,
    mapped.facilityRspo,
    mapped.facilityWebsite,
    mapped.facilityContactPerson,
    mapped.facilityContactPosition,
    mapped.facilityPhone,
    mapped.facilityEmail,
  ];
}

function applyWorkshopRowFormats(row: ExcelJS.Row) {
  const dateIndexes = [
    WORKSHOP_EXPORT_DATE_COLUMN_INDEXES.v1Delivery,
    WORKSHOP_EXPORT_DATE_COLUMN_INDEXES.v2Start,
    WORKSHOP_EXPORT_DATE_COLUMN_INDEXES.v2End,
  ];
  for (const index of dateIndexes) {
    const cell = row.getCell(index);
    if (cell.value instanceof Date) {
      cell.numFmt = WORKSHOP_DATE_NUM_FMT;
    }
  }
  const declarationCell = row.getCell(WORKSHOP_EXPORT_DATE_COLUMN_INDEXES.declarationWhen);
  if (declarationCell.value instanceof Date) {
    declarationCell.numFmt = DECLARATION_AT_NUM_FMT;
  }
  const feeCell = row.getCell(WORKSHOP_EXPORT_FEE_COLUMN_INDEX);
  if (typeof feeCell.value === "number") {
    feeCell.numFmt = FEE_NUM_FMT;
  }
}

export async function buildAdminWorkshopsExportStream(
  client: Client,
  month: string,
  options: {
    pageSize?: number;
  } = {},
): Promise<WorkshopsExportBuildResult> {
  const pageSize = options.pageSize ?? WORKSHOP_EXPORT_PAGE_SIZE;

  const { count, error: countError } = await countSubmittedWorkshopRowsForMonth(client, month);
  if (countError) {
    return { ok: false, reason: "read-error", rowCount: 0 };
  }
  if (count > WORKSHOP_EXPORT_CAP) {
    return { ok: false, reason: "cap_exceeded", rowCount: count };
  }

  const dictionaryLoad = await loadWorkshopExportDictionaries(client);
  if (dictionaryLoad.error || !dictionaryLoad.maps) {
    return { ok: false, reason: "read-error", rowCount: 0 };
  }

  const stream = new PassThrough();
  const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({ stream, useStyles: true });
  const sheet = workbook.addWorksheet("Warsztaty");
  sheet.addRow([...WORKSHOP_EXPORT_HEADERS]).commit();

  let written = 0;
  try {
    for (let offset = 0; offset < count; offset += pageSize) {
      const { data, error } = await listSubmittedWorkshopRowsPage(
        client,
        month,
        offset,
        pageSize,
      );
      if (error) {
        stream.destroy(error);
        return { ok: false, reason: "read-error", rowCount: written };
      }
      for (const raw of data ?? []) {
        const mapped = mapWorkshopRowForExport(raw, month, dictionaryLoad.maps);
        const excelRow = sheet.addRow(workshopExportRowValues(mapped));
        applyWorkshopRowFormats(excelRow);
        excelRow.commit();
        written += 1;
      }
    }

    if (written !== count) {
      stream.destroy(new Error("page count mismatch"));
      return { ok: false, reason: "page_mismatch", rowCount: written };
    }

    await workbook.commit();
    return { ok: true, stream, rowCount: written };
  } catch {
    stream.destroy();
    return { ok: false, reason: "builder-error", rowCount: written };
  }
}