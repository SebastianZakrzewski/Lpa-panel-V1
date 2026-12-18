import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { countSubmittedWorkshopChildrenForReport } from "@/features/admin/repositories/admin-report-read-repository";
import {
  callChooseZeroMonthlyReport,
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";
import {
  callSubmitMonthlyReport,
  insertWorkshop,
} from "@/features/report/repositories/workshops-repository";
import { listTrainerSettlementLines } from "@/features/settlements/repositories/settlement-ledger-repository";
import type { Database } from "@/lib/supabase/database.types";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";
import { assertLocalDatabaseUrl, assertUuid, execPsql } from "../../scripts/local-db-guard.mjs";

import {
  createServiceRoleAdmin,
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  markFacilitySqlSubmitReady,
  markWorkshopV2SubmitReady,
  resolveLocalDatabaseUrl,
} from "../support/fixtures";

const url = resolveSupabaseUrl();
const anon = resolveSupabaseAnonKey();
const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function signInAsAdmin() {
  const admin = createServiceRoleAdmin();
  const email = `admin-b21-${crypto.randomUUID()}@example.com`;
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
  return { userClient, userId };
}

describe("integration / B2-1 agreement RLS and submitted report immutability", () => {
  it.skipIf(!hasLocalSupabase)(
    "trainer cannot read rates; admin can; submit and settlements still work (BUG-006)",
    async () => {
      const trainer = await createTrainerFixture();
      const agreementId = crypto.randomUUID();
      const rateId = crypto.randomUUID();
      const dbUrl = resolveLocalDatabaseUrl();
      assertLocalDatabaseUrl(dbUrl);
      assertUuid(agreementId);
      assertUuid(rateId);
      execPsql(
        dbUrl,
        `
          INSERT INTO lpa.agreements (id, code, name, valid)
          VALUES (
            :'agreement_id'::uuid,
            'b21-int-' || substring(:'agreement_id'::text, 1, 8),
            'B21 integration agreement',
            daterange('2020-01-01', NULL)
          );

          INSERT INTO lpa.agreement_rates (id, agreement_id, basis, direction, rate_grosz, valid)
          VALUES (
            :'rate_id'::uuid,
            :'agreement_id'::uuid,
            'child',
            'trainer_pays_foundation',
            180,
            daterange('2020-01-01', NULL)
          );
        `,
        { agreement_id: agreementId, rate_id: rateId },
      );

      const { data: trainerRates, error: ratesError } = await trainer.client
        .from("agreement_rates")
        .select("id");
      expect(ratesError).toBeNull();
      expect(trainerRates?.length ?? 0).toBe(0);

      const { data: trainerAgreements } = await trainer.client.from("agreements").select("id");
      expect(trainerAgreements?.length ?? 0).toBe(0);

      const { userClient: adminClient } = await signInAsAdmin();
      const { data: adminRates } = await adminClient
        .from("agreement_rates")
        .select("id")
        .eq("id", rateId);
      expect(adminRates?.length).toBe(1);

      const assessed = assessFacility({
        name: "Placówka B21",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row } = await insertFacilityForOwner(trainer.client, trainer.userId, assessed.fields);
      if (row?.id) {
        markFacilitySqlSubmitReady(row.id);
      }

      const month = "2026-05-01";
      const delivery = "2026-05-15";
      const childCount = 2;
      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: row!.id,
        organizer: "own",
        own_pricing: "paid",
        children: childCount,
        delivery_date: delivery,
        delivery_end_date: delivery,
        state: "draft",
      });
      markWorkshopV2SubmitReady(workshopId);

      const objectKey = `${trainer.userId}/${workshopId}/${crypto.randomUUID()}`;
      const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x0a]);
      await trainer.client.storage
        .from("lpa-workshop-files")
        .upload(objectKey, pdfBytes, { contentType: "application/pdf", upsert: false });
      await trainer.client.from("workshop_documents").insert({
        workshop_id: workshopId,
        object_key: objectKey,
        mime_type: "application/pdf",
        size_bytes: pdfBytes.byteLength,
        original_name: "confirm.pdf",
        created_by: trainer.userId,
        trainer_id: trainer.userId,
      });

      const submit = await callSubmitMonthlyReport(trainer.client, report!.id, report!.version, true);
      expect(submit.error).toBeNull();
      const submitted = Array.isArray(submit.data) ? submit.data[0] : submit.data;
      expect(submitted?.status).toBe("submitted");

      const { data: workshopRow } = await trainer.client
        .from("workshops")
        .select("frozen_amount_grosz, agreement_rate_id")
        .eq("id", workshopId)
        .single();
      expect(workshopRow?.frozen_amount_grosz).toBe(childCount * 180);
      expect(workshopRow?.agreement_rate_id).toBe(rateId);

      const lines = await listTrainerSettlementLines(trainer.client, trainer.userId);
      expect(lines.error).toBe(false);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "admin cannot mutate submitted monthly_reports; read paths still work (BUG-007)",
    async () => {
      const trainer = await createTrainerFixture();
      const { userClient: adminClient } = await signInAsAdmin();
      const month = "2026-09-01";

      const chosen = await callChooseZeroMonthlyReport(trainer.client, month);
      expect(chosen.error).toBeNull();
      const report = Array.isArray(chosen.data) ? chosen.data[0] : chosen.data;
      expect(report).toBeTruthy();

      const zeroSubmit = await callSubmitMonthlyReport(
        trainer.client,
        report!.id,
        report!.version,
        true,
      );
      expect(zeroSubmit.error).toBeNull();

      const { data: updated, error: updateError } = await adminClient
        .from("monthly_reports")
        .update({ kind: "zero" })
        .eq("id", report!.id)
        .select("id");
      expect(updateError).toBeNull();
      expect(updated?.length ?? 0).toBe(0);

      const { data: stillSubmitted } = await adminClient
        .from("monthly_reports")
        .select("status")
        .eq("id", report!.id)
        .single();
      expect(stillSubmitted?.status).toBe("submitted");

      const readBack = await adminClient
        .from("monthly_reports")
        .select("id, trainer_id, month, status")
        .eq("id", report!.id)
        .single();
      expect(readBack.error).toBeNull();
      expect(readBack.data?.status).toBe("submitted");

      const grid = await countSubmittedWorkshopChildrenForReport(
        adminClient,
        trainer.userId,
        month,
      );
      expect(grid.error).toBeFalsy();
    },
  );
});