import { Readable } from "node:stream";

import { createClient } from "@supabase/supabase-js";
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import { WORKSHOP_EXPORT_HEADERS } from "@/features/admin/domain/admin-export-workbook";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { buildAdminSummaryExportStream } from "@/features/admin/server/build-admin-summary-export";
import { buildAdminWorkshopsExportStream } from "@/features/admin/server/build-admin-workshops-export";
import { insertOpenWorkshopsReport } from "@/features/report/repositories/monthly-reports-repository";
import {
  callSubmitMonthlyReport,
  insertWorkshop,
} from "@/features/report/repositories/workshops-repository";
import type { Database } from "@/lib/supabase/database.types";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";

import {
  createServiceRoleAdmin,
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  markFacilitySqlSubmitReady,
  markWorkshopV2SubmitReady,
} from "../support/fixtures";

const url = resolveSupabaseUrl();
const anon = resolveSupabaseAnonKey();
const hasLocalSupabase = hasLocalSupabaseForFixtures();

const COMPANY_MARKER = "eksport-v2-komorki-firma";
const FACILITY_PHONE = "501502503";

function workshopColumnIndex(header: (typeof WORKSHOP_EXPORT_HEADERS)[number]): number {
  const index = WORKSHOP_EXPORT_HEADERS.indexOf(header);
  expect(index, `header ${header}`).toBeGreaterThanOrEqual(0);
  return index + 1;
}

async function signInAsAdmin() {
  const admin = createServiceRoleAdmin();
  const email = `admin-e08-10-${crypto.randomUUID()}@example.com`;
  const password = "haslo1234";
  const { data: created } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  const userId = created.user!.id;
  await admin.schema("lpa").from("user_roles").insert({ user_id: userId, role: "admin" });
  const userClient = createClient<Database>(url!, anon!, { db: { schema: "lpa" } });
  await userClient.auth.signInWithPassword({ email, password });
  return { userClient, admin };
}

async function readWorkbook(stream: Readable): Promise<ExcelJS.Workbook> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk));
  }
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.concat(chunks) as unknown as ExcelJS.Buffer);
  return wb;
}

function firstDataRowForCompany(sheet: ExcelJS.Worksheet, companyMarker: string): ExcelJS.Row {
  const values = sheet.getSheetValues();
  for (let rowIndex = 2; rowIndex < values.length; rowIndex += 1) {
    const row = values[rowIndex];
    if (!Array.isArray(row)) {
      continue;
    }
    if (String(row[1] ?? "").includes(companyMarker)) {
      return sheet.getRow(rowIndex);
    }
  }
  throw new Error(`no export row for ${companyMarker}`);
}

describe("integration / E08-10 workshop export v2 cells", () => {
  it.skipIf(!hasLocalSupabase)(
    "submitted workshop row has declaration, dictionary label, contact phone, and empty end date (E08-10-REQ-02..04)",
    async () => {
      const trainer = await createTrainerFixture();
      const { userClient: adminClient, admin: service } = await signInAsAdmin();
      const month = "2026-11-01";

      await service
        .schema("lpa")
        .from("trainers")
        .update({ company_name: COMPANY_MARKER })
        .eq("id", trainer.userId);

      const assessed = assessFacility({
        name: "Placówka eksport v2",
        kind: "school",
        city: "Miasto testowe",
        postalCode: "00-000",
        phone: FACILITY_PHONE,
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row: facility } = await insertFacilityForOwner(
        trainer.client,
        trainer.userId,
        assessed.fields,
      );
      if (facility?.id) {
        markFacilitySqlSubmitReady(facility.id);
      }

      const { data: report } = await insertOpenWorkshopsReport(
        trainer.client,
        trainer.userId,
        month,
      );
      expect(report).toBeTruthy();
      const workshopId = crypto.randomUUID();
      await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: facility!.id,
        organizer: "foundation",
        children: 5,
        teaching_periods: 2,
        delivery_date: "2026-11-12",
        delivery_end_date: null,
        state: "draft",
      });
      markWorkshopV2SubmitReady(workshopId);

      const { error: clearEndBeforeSubmitError } = await trainer.client
        .schema("lpa")
        .from("workshops")
        .update({ delivery_end_date: null })
        .eq("id", workshopId);
      expect(clearEndBeforeSubmitError).toBeNull();

      const { error: submitError } = await callSubmitMonthlyReport(
        trainer.client,
        report!.id,
        report!.version,
        true,
      );
      expect(submitError).toBeNull();

      const { data: clearedRow, error: readBackError } = await adminClient
        .schema("lpa")
        .from("workshops")
        .select("delivery_end_date")
        .eq("id", workshopId)
        .single();
      expect(readBackError).toBeNull();
      expect(clearedRow?.delivery_end_date).toBeNull();

      const workshopsBuilt = await buildAdminWorkshopsExportStream(adminClient, month);
      expect(workshopsBuilt.ok).toBe(true);
      if (!workshopsBuilt.ok) {
        return;
      }
      const workshopWb = await readWorkbook(workshopsBuilt.stream);
      const workshopSheet = workshopWb.worksheets[0];
      expect(workshopSheet).toBeTruthy();
      const dataRow = firstDataRowForCompany(workshopSheet!, COMPANY_MARKER);

      const declarationCol = workshopColumnIndex("Oświadczenie");
      const rodzajCol = workshopColumnIndex("Rodzaj");
      const telefonCol = workshopColumnIndex("Telefon");
      const dataDoCol = workshopColumnIndex("Data do");

      expect(String(dataRow.getCell(declarationCol).value ?? "")).toBe("Tak");
      expect(String(dataRow.getCell(rodzajCol).value ?? "")).toBe("Szkoła podstawowa");
      expect(String(dataRow.getCell(rodzajCol).value ?? "")).not.toBe("primary_school");
      expect(String(dataRow.getCell(telefonCol).value ?? "")).toBe(FACILITY_PHONE);
      const dataDoValue = dataRow.getCell(dataDoCol).value;
      expect(dataDoValue === "" || dataDoValue === null || dataDoValue === undefined).toBe(
        true,
      );

      const summaryBuilt = await buildAdminSummaryExportStream(adminClient, month, {
        reportingStartMonth: "2026-01-01",
        deadlineDay: 5,
      });
      expect(summaryBuilt.ok).toBe(true);
      if (!summaryBuilt.ok) {
        return;
      }
      const summaryWb = await readWorkbook(summaryBuilt.stream);
      const summarySheet = summaryWb.worksheets[0];
      const summaryHeaderRow = summarySheet?.getRow(1);
      const summaryHeaders = [1, 2, 3, 4, 5, 6].map((col) =>
        String(summaryHeaderRow?.getCell(col).value ?? ""),
      );
      expect(summaryHeaders).not.toContain("Telefon");
      expect(summaryHeaders.join("|")).not.toMatch(/telefon/i);

      const summaryDataRow = firstDataRowForCompany(summarySheet!, COMPANY_MARKER);
      expect(summaryDataRow.cellCount).toBeLessThanOrEqual(6);
      for (let col = 1; col <= 6; col += 1) {
        expect(String(summaryDataRow.getCell(col).value ?? "")).not.toBe(FACILITY_PHONE);
      }
    },
  );
});