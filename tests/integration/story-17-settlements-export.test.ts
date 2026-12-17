import { Readable } from "node:stream";

import ExcelJS from "exceljs";
import type { PostgrestError } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { ADMIN_BLANK_CONTRACT_SETTLEMENT } from "@/features/admin/domain/admin-messages";
import { buildAdminSummaryExportStream } from "@/features/admin/server/build-admin-summary-export";
import { listTrainerSettlementLines } from "@/features/settlements/repositories/settlement-ledger-repository";
import { assertLocalDatabaseUrl, assertUuid, execPsql } from "../../scripts/local-db-guard.mjs";
import {
  createServiceRoleAdmin,
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  resolveLocalDatabaseUrl,
} from "../support/fixtures";

function expectNoDbError(error: PostgrestError | null) {
  expect(error).toBeNull();
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function assertIsoDate(value: string): string {
  if (!ISO_DATE_RE.test(value)) {
    throw new Error(`expected ISO date YYYY-MM-DD, got ${JSON.stringify(value)}`);
  }
  return value;
}

function insertSettlementFixture(input: {
  trainerId: string;
  month: string;
  delivery: string;
}): void {
  const trainer_id = assertUuid(input.trainerId);
  const month = assertIsoDate(input.month);
  const delivery = assertIsoDate(input.delivery);
  const dbUrl = resolveLocalDatabaseUrl();
  assertLocalDatabaseUrl(dbUrl);
  execPsql(
    dbUrl,
    `
      SELECT set_config('story17.trainer_id', :'trainer_id', false),
             set_config('story17.month', :'month', false),
             set_config('story17.delivery', :'delivery', false);

      DO $do$
      DECLARE
        p_trainer_id uuid := current_setting('story17.trainer_id')::uuid;
        p_month date := current_setting('story17.month')::date;
        p_delivery date := current_setting('story17.delivery')::date;
        fac uuid := gen_random_uuid();
        rep uuid := gen_random_uuid();
        ws uuid := gen_random_uuid();
        item uuid := gen_random_uuid();
        ag uuid := gen_random_uuid();
        ar uuid := gen_random_uuid();
      BEGIN
        INSERT INTO lpa.facilities (id, owner_trainer_id, kind, name, city)
        VALUES (fac, p_trainer_id, 'school', 'Placówka izolacja', 'Miasto');

        ALTER TABLE lpa.monthly_reports DISABLE TRIGGER USER;
        ALTER TABLE lpa.workshops DISABLE TRIGGER USER;

        INSERT INTO lpa.monthly_reports (id, trainer_id, month, kind, status, version)
        VALUES (rep, p_trainer_id, p_month, 'workshops', 'submitted', 1);

        INSERT INTO lpa.workshops (
          id,
          trainer_id,
          facility_id,
          delivery_date,
          delivery_end_date,
          report_month,
          state,
          organizer,
          foundation_hours,
          version
        )
        VALUES (
          ws,
          p_trainer_id,
          fac,
          p_delivery,
          p_delivery,
          p_month,
          'submitted',
          'foundation',
          1,
          1
        );

        ALTER TABLE lpa.monthly_reports ENABLE TRIGGER USER;
        ALTER TABLE lpa.workshops ENABLE TRIGGER USER;

        INSERT INTO lpa.agreements (id, code, name, valid)
        VALUES (ag, 'story17-' || substring(gen_random_uuid()::text, 1, 8), 'Story 17 agreement', daterange('2020-01-01', NULL));

        INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
        VALUES (ar, ag, 'hour', 'foundation_pays_trainer', 1, daterange('2020-01-01', NULL));

        ALTER TABLE lpa.settlement_items DISABLE TRIGGER USER;
        ALTER TABLE lpa.settlement_item_versions DISABLE TRIGGER USER;

        INSERT INTO lpa.settlement_items (id, report_id, workshop_id, trainer_id, status, current_version)
        VALUES (item, rep, ws, p_trainer_id, 'eligible', 1);

        INSERT INTO lpa.settlement_item_versions (
          item_id, version, workshop_version, agreement_id, basis, direction, quantity, rate_grosz, amount_grosz
        )
        VALUES (item, 1, 1, ag, 'hour', 'foundation_pays_trainer', 1, 1, 1);

        ALTER TABLE lpa.settlement_items ENABLE TRIGGER USER;
        ALTER TABLE lpa.settlement_item_versions ENABLE TRIGGER USER;
      END
      $do$;
    `,
    { trainer_id, month, delivery },
  );
}

const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function readSummaryFirstColumn(stream: Readable): Promise<string[]> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk));
  }
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.concat(chunks) as unknown as ExcelJS.Buffer);
  const sheet = wb.worksheets[0];
  const values: string[] = [];
  sheet?.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }
    values.push(String(row.getCell(1).value ?? ""));
  });
  return values;
}

describe("integration / story 17 settlements and export names", () => {
  it.skipIf(!hasLocalSupabase)(
    "summary export uses contract personal names and invoice company name",
    async () => {
      const contractTrainer = await createTrainerFixture();
      const invoiceTrainer = await createTrainerFixture();
      const { userClient: adminClient } = await (async () => {
        const admin = createServiceRoleAdmin();
        const email = `story-17-admin-${crypto.randomUUID()}@example.com`;
        const password = "haslo1234";
        const { data: created } = await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
        });
        const userId = created.user!.id;
        const { error: roleError } = await admin
          .schema("lpa")
          .from("user_roles")
          .insert({ user_id: userId, role: "admin" });
        expectNoDbError(roleError);
        await contractTrainer.client.auth.signOut();
        await invoiceTrainer.client.auth.signOut();
        const { createClient } = await import("@supabase/supabase-js");
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
        const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
        const userClient = createClient(url, anon, { db: { schema: "lpa" } });
        await userClient.auth.signInWithPassword({ email, password });
        return { userClient };
      })();

      const service = createServiceRoleAdmin();
      const { error: contractError } = await service
        .schema("lpa")
        .from("trainers")
        .update({
          settlement_kind: "contract",
          first_name: "Eksport",
          last_name: "Kontrakt",
          company_name: "Firma nie w eksporcie",
        })
        .eq("id", contractTrainer.userId);
      expectNoDbError(contractError);
      const { error: invoiceError } = await service
        .schema("lpa")
        .from("trainers")
        .update({
          settlement_kind: "invoice",
          company_name: "eksport-faktura-firma",
          company_tax_id: "0000000000",
          company_address: "Adres testowy eksport",
        })
        .eq("id", invoiceTrainer.userId);
      expectNoDbError(invoiceError);

      const month = "2026-11-01";
      const built = await buildAdminSummaryExportStream(adminClient, month, {
        reportingStartMonth: "2026-01-01",
        deadlineDay: 5,
      });
      expect(built.ok).toBe(true);
      if (!built.ok) {
        return;
      }
      const names = await readSummaryFirstColumn(built.stream);
      expect(names).toContain("Eksport Kontrakt");
      expect(names).not.toContain("Firma nie w eksporcie");
      expect(names).toContain("eksport-faktura-firma");
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "contract trainer with empty personal names uses settlement fallback in summary export",
    async () => {
      const contractTrainer = await createTrainerFixture();
      const service = createServiceRoleAdmin();
      const { error: updateError } = await service
        .schema("lpa")
        .from("trainers")
        .update({
          settlement_kind: "contract",
          first_name: "",
          last_name: "",
          company_name: "Ignored",
        })
        .eq("id", contractTrainer.userId);
      expectNoDbError(updateError);

      const admin = createServiceRoleAdmin();
      const email = `story-17-admin2-${crypto.randomUUID()}@example.com`;
      const password = "haslo1234";
      const { data: created } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      const { error: roleError } = await admin
        .schema("lpa")
        .from("user_roles")
        .insert({ user_id: created.user!.id, role: "admin" });
      expectNoDbError(roleError);
      const { createClient } = await import("@supabase/supabase-js");
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
      const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
      const adminClient = createClient(url, anon, { db: { schema: "lpa" } });
      await adminClient.auth.signInWithPassword({ email, password });

      const built = await buildAdminSummaryExportStream(adminClient, "2026-11-01", {
        reportingStartMonth: "2026-01-01",
        deadlineDay: 5,
      });
      expect(built.ok).toBe(true);
      if (!built.ok) {
        return;
      }
      const names = await readSummaryFirstColumn(built.stream);
      expect(names).toContain(ADMIN_BLANK_CONTRACT_SETTLEMENT);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "trainer B user client reads no settlement lines for trainer A (REQ-17-02)",
    async () => {
      const trainerA = await createTrainerFixture();
      const trainerB = await createTrainerFixture();
      insertSettlementFixture({
        trainerId: trainerA.userId,
        month: "2026-09-01",
        delivery: "2026-09-12",
      });

      const { lines: linesA } = await listTrainerSettlementLines(trainerA.client, trainerA.userId);
      expect(linesA.length).toBe(1);

      const { lines: linesB, error } = await listTrainerSettlementLines(
        trainerB.client,
        trainerB.userId,
      );
      expect(error).toBe(false);
      expect(linesB).toEqual([]);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "dual-role admin+trainer list applies trainer_id filter and omits other trainers (REQ-17-02)",
    async () => {
      const trainerA = await createTrainerFixture();
      const dualTrainer = await createTrainerFixture();
      const service = createServiceRoleAdmin();
      const { error: roleError } = await service
        .schema("lpa")
        .from("user_roles")
        .insert({ user_id: dualTrainer.userId, role: "admin" });
      expectNoDbError(roleError);

      insertSettlementFixture({
        trainerId: trainerA.userId,
        month: "2026-08-01",
        delivery: "2026-08-10",
      });
      insertSettlementFixture({
        trainerId: dualTrainer.userId,
        month: "2026-10-01",
        delivery: "2026-10-11",
      });

      const { lines: linesA } = await listTrainerSettlementLines(trainerA.client, trainerA.userId);
      expect(linesA).toHaveLength(1);

      const { lines: dualLines, error } = await listTrainerSettlementLines(
        dualTrainer.client,
        dualTrainer.userId,
      );
      expect(error).toBe(false);
      expect(dualLines).toHaveLength(1);
      expect(dualLines[0]?.id).not.toBe(linesA[0]?.id);
    },
  );
});