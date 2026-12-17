import { Readable } from "node:stream";

import { createClient } from "@supabase/supabase-js";
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { buildAdminWorkshopsExportStream } from "@/features/admin/server/build-admin-workshops-export";
import { buildAdminSummaryExportStream } from "@/features/admin/server/build-admin-summary-export";
import {
  WORKSHOP_EXPORT_HEADERS,
  WORKSHOP_EXPORT_PAGE_SIZE,
} from "@/features/admin/domain/admin-export-workbook";
import {
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";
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

const SUMMARY_EXPORT_HEADERS = [
  "Firma",
  "Godziny KF",
  "Dzieci (odpłatnie)",
  "Licencja",
  "Dzieci (nieodpłatnie)",
  "Status",
] as const;

const FORBIDDEN_WORKSHOP_EXPORT_HEADER_PATTERNS = [/^nip$/i, /stawka/i] as const;

const FORBIDDEN_SUMMARY_EXPORT_HEADER_PATTERNS = [
  /^nip$/i,
  /telefon/i,
  /e-?mail/i,
  /ulica/i,
  /pliku/i,
  /stawka/i,
  /rejestracj/i,
] as const;

function headerCells(sheet: ExcelJS.Worksheet | undefined): string[] {
  const row = sheet?.getRow(1);
  if (!row) {
    return [];
  }
  return WORKSHOP_EXPORT_HEADERS.map((_, index) => String(row.getCell(index + 1).value ?? ""));
}

function summaryHeaderCells(sheet: ExcelJS.Worksheet | undefined): string[] {
  const row = sheet?.getRow(1);
  if (!row) {
    return [];
  }
  return SUMMARY_EXPORT_HEADERS.map((_, index) => String(row.getCell(index + 1).value ?? ""));
}

function assertNoForbiddenHeaders(headers: string[], patterns: readonly RegExp[]) {
  for (const header of headers) {
    for (const pattern of patterns) {
      expect(header, `forbidden header ${header}`).not.toMatch(pattern);
    }
  }
}

async function signInAsAdmin() {
  const admin = createServiceRoleAdmin();
  const email = `admin-export-${crypto.randomUUID()}@example.com`;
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
  return { userClient, userId, admin };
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

describe("integration / E06 admin export", () => {
  it.skipIf(!hasLocalSupabase)(
    "workshop and summary files expose only approved headers (E06-REQ-100,101,102,107,122)",
    async () => {
      const trainer = await createTrainerFixture();
      const { userClient: adminClient } = await signInAsAdmin();
      const month = "2026-10-01";
      const service = createServiceRoleAdmin();
      await service
        .schema("lpa")
        .from("trainers")
        .update({ company_name: "eksport-header-firma" })
        .eq("id", trainer.userId);

      const assessed = assessFacility({
        name: "Placówka header",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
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
        children: 2,
        teaching_periods: 1,
        delivery_date: "2026-10-15",
        delivery_end_date: "2026-10-15",
        state: "draft",
      });
      markWorkshopV2SubmitReady(workshopId);
      await callSubmitMonthlyReport(trainer.client, report!.id, report!.version, true);

      const workshopsBuilt = await buildAdminWorkshopsExportStream(adminClient, month);
      expect(workshopsBuilt.ok).toBe(true);
      if (!workshopsBuilt.ok) {
        return;
      }
      const workshopWb = await readWorkbook(workshopsBuilt.stream);
      const workshopHeaders = headerCells(workshopWb.worksheets[0]);
      expect(workshopHeaders).toEqual([...WORKSHOP_EXPORT_HEADERS]);
      expect(workshopHeaders).toHaveLength(WORKSHOP_EXPORT_HEADERS.length);
      assertNoForbiddenHeaders(workshopHeaders, FORBIDDEN_WORKSHOP_EXPORT_HEADER_PATTERNS);

      const summaryBuilt = await buildAdminSummaryExportStream(adminClient, month, {
        reportingStartMonth: "2026-01-01",
        deadlineDay: 5,
      });
      expect(summaryBuilt.ok).toBe(true);
      if (!summaryBuilt.ok) {
        return;
      }
      const summaryWb = await readWorkbook(summaryBuilt.stream);
      const summaryHeaders = summaryHeaderCells(summaryWb.worksheets[0]);
      expect(summaryHeaders).toEqual([...SUMMARY_EXPORT_HEADERS]);
      expect(summaryHeaders).toHaveLength(6);
      assertNoForbiddenHeaders(summaryHeaders, FORBIDDEN_SUMMARY_EXPORT_HEADER_PATTERNS);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "draft and open workshops omitted from workshop and summary files (E06-REQ-111,118,124,125, INV-7c)",
    async () => {
      const submittedTrainer = await createTrainerFixture();
      const draftTrainer = await createTrainerFixture();
      const openTrainer = await createTrainerFixture();
      const { userClient: adminClient } = await signInAsAdmin();
      const month = "2026-08-01";

      async function seedTrainerWorkshop(
        trainer: Awaited<ReturnType<typeof createTrainerFixture>>,
        label: string,
        submit: boolean,
      ) {
        const assessed = assessFacility({
          name: `Placówka ${label}`,
          kind: "school",
          city: "Miasto",
          postalCode: "00-000",
          phone: "123456789",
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
          children: 3,
          teaching_periods: 2,
          delivery_date: "2026-08-12",
          delivery_end_date: "2026-08-12",
          state: "draft",
        });
        if (submit) {
          markWorkshopV2SubmitReady(workshopId);
          const { error } = await callSubmitMonthlyReport(
            trainer.client,
            report!.id,
            report!.version,
            true,
          );
          expect(error).toBeNull();
        }
      }

      const admin = createServiceRoleAdmin();
      await admin
        .schema("lpa")
        .from("trainers")
        .update({ company_name: "eksport-firma-zlozony" })
        .eq("id", submittedTrainer.userId);
      await admin
        .schema("lpa")
        .from("trainers")
        .update({ company_name: "eksport-firma-szkic" })
        .eq("id", draftTrainer.userId);
      await admin
        .schema("lpa")
        .from("trainers")
        .update({ company_name: "eksport-firma-otwarty" })
        .eq("id", openTrainer.userId);

      await seedTrainerWorkshop(submittedTrainer, "sub", true);
      await seedTrainerWorkshop(draftTrainer, "draft", false);
      await seedTrainerWorkshop(openTrainer, "open", false);

      const workshopsBuilt = await buildAdminWorkshopsExportStream(adminClient, month, {
        pageSize: 2,
      });
      expect(workshopsBuilt.ok).toBe(true);
      if (!workshopsBuilt.ok) {
        return;
      }
      const wb = await readWorkbook(workshopsBuilt.stream);
      const sheet = wb.worksheets[0];
      const companies =
        sheet
          ?.getSheetValues()
          .slice(2)
          .map((row) => (Array.isArray(row) ? String(row[1] ?? "") : "")) ?? [];
      expect(companies.filter((name) => name.includes("eksport-firma-zlozony"))).toHaveLength(1);
      expect(companies.some((name) => name.includes("eksport-firma-szkic"))).toBe(false);
      expect(companies.some((name) => name.includes("eksport-firma-otwarty"))).toBe(false);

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
      const summaryRows =
        summarySheet?.getSheetValues().slice(2).filter(Array.isArray) ?? [];
      const submittedRow = summaryRows.find((row) =>
        String(row[1] ?? "").includes("eksport-firma-zlozony"),
      );
      const draftRow = summaryRows.find((row) =>
        String(row[1] ?? "").includes("eksport-firma-szkic"),
      );
      expect(submittedRow?.[6]).toBe("Złożony");
      expect(draftRow?.[6]).toBe("Szkic");
      // Blank summary cells are omitted in the xlsx stream (undefined when read back).
      expect(draftRow?.[2] ?? "").toBe("");
      expect(draftRow?.[3] ?? "").toBe("");
      expect(draftRow?.[4] ?? "").toBe("");
      expect(draftRow?.[5] ?? "").toBe("");
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "paging uses stable page size (delta 1, page size injection)",
    async () => {
      const trainer = await createTrainerFixture();
      const { userClient: adminClient } = await signInAsAdmin();
      const month = "2026-09-01";
      const service = createServiceRoleAdmin();
      await service
        .schema("lpa")
        .from("trainers")
        .update({ company_name: "eksport-paging-firma" })
        .eq("id", trainer.userId);
      const assessed = assessFacility({
        name: "Placówka paging",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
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
      for (let index = 0; index < 3; index += 1) {
        const loopWorkshopId = crypto.randomUUID();
        await insertWorkshop(trainer.client, {
          id: loopWorkshopId,
          trainer_id: trainer.userId,
          facility_id: facility!.id,
          organizer: "foundation",
          children: 1,
          teaching_periods: 1,
          delivery_date: `2026-09-${10 + index}`,
          delivery_end_date: `2026-09-${10 + index}`,
          state: "draft",
        });
        markWorkshopV2SubmitReady(loopWorkshopId);
      }
      await callSubmitMonthlyReport(trainer.client, report!.id, report!.version, true);

      const built = await buildAdminWorkshopsExportStream(adminClient, month, { pageSize: 2 });
      expect(built.ok).toBe(true);
      if (!built.ok) {
        return;
      }
      const wb = await readWorkbook(built.stream);
      const companies =
        wb.worksheets[0]
          ?.getSheetValues()
          .slice(2)
          .map((row) => (Array.isArray(row) ? String(row[1] ?? "") : "")) ?? [];
      expect(companies.filter((name) => name.includes("eksport-paging-firma"))).toHaveLength(3);
      expect(WORKSHOP_EXPORT_PAGE_SIZE).toBe(1000);
    },
  );
});