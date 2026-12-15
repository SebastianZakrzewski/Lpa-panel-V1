import ExcelJS from "exceljs";
import { PassThrough } from "node:stream";

import {
  WORKSHOP_EXPORT_CAP,
  WORKSHOP_EXPORT_PAGE_SIZE,
  WORKSHOP_DATE_NUM_FMT,
  FEE_NUM_FMT,
  deliveryDateCellValue,
  escapeWorkbookText,
  frozenGroszToFeeCell,
  modelLabelForExport,
} from "@/features/admin/domain/admin-export-workbook";
import {
  countSubmittedWorkshopRowsForMonth,
  listSubmittedWorkshopRowsPage,
  type SubmittedWorkshopQueryMode,
} from "@/features/admin/repositories/admin-export-read-repository";
import { mapWorkshopRowForExport } from "@/features/admin/server/admin-export-map-row";
import type { createServerSupabaseClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createServerSupabaseClient>>;

const HEADERS = [
  "Firma",
  "Placówka",
  "Data realizacji",
  "Model",
  "Liczba dzieci",
  "Godziny",
  "Opłata",
];

export type WorkshopsExportBuildResult =
  | { ok: true; stream: PassThrough; rowCount: number }
  | { ok: false; reason: "cap_exceeded" | "read-error" | "page_mismatch" | "builder-error" };

export async function buildAdminWorkshopsExportStream(
  client: Client,
  month: string,
  options: {
    pageSize?: number;
    mode?: SubmittedWorkshopQueryMode;
  } = {},
): Promise<WorkshopsExportBuildResult> {
  const pageSize = options.pageSize ?? WORKSHOP_EXPORT_PAGE_SIZE;
  const mode = options.mode ?? "submitted-only";

  const { count, error: countError } = await countSubmittedWorkshopRowsForMonth(
    client,
    month,
    mode,
  );
  if (countError) {
    return { ok: false, reason: "read-error" };
  }
  if (count > WORKSHOP_EXPORT_CAP) {
    return { ok: false, reason: "cap_exceeded" };
  }

  const stream = new PassThrough();
  const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({ stream, useStyles: true });
  const sheet = workbook.addWorksheet("Warsztaty");
  sheet.addRow(HEADERS).commit();

  let written = 0;
  try {
    for (let offset = 0; offset < count; offset += pageSize) {
      const { data, error } = await listSubmittedWorkshopRowsPage(
        client,
        month,
        offset,
        pageSize,
        mode,
      );
      if (error) {
        stream.destroy(error);
        return { ok: false, reason: "read-error" };
      }
      for (const raw of data ?? []) {
        const mapped = mapWorkshopRowForExport(raw, month);
        const row = sheet.addRow([
          mapped.companyName,
          mapped.facilityName,
          deliveryDateCellValue(mapped.deliveryDate),
          escapeWorkbookText(modelLabelForExport(mapped.model)),
          mapped.children ?? "",
          mapped.model === "kf" ? (mapped.teachingPeriods ?? "") : "",
          frozenGroszToFeeCell(mapped.frozenGrosz, mapped.model),
        ]);
        row.getCell(3).numFmt = WORKSHOP_DATE_NUM_FMT;
        const feeCell = row.getCell(7);
        if (typeof feeCell.value === "number") {
          feeCell.numFmt = FEE_NUM_FMT;
        }
        row.commit();
        written += 1;
      }
    }

    if (written !== count) {
      stream.destroy(new Error("page count mismatch"));
      return { ok: false, reason: "page_mismatch" };
    }

    await workbook.commit();
    return { ok: true, stream, rowCount: written };
  } catch {
    stream.destroy();
    return { ok: false, reason: "builder-error" };
  }
}