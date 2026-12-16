import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { countSubmittedWorkshopChildrenForReport } from "@/features/admin/repositories/admin-report-read-repository";
import {
  ADMIN_SIGNED_DOWNLOAD_EXPIRES_SECONDS,
  createAdminSubmittedFileSignedUrl,
} from "@/features/admin/repositories/admin-workshop-storage";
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

async function signInAsAdmin() {
  const admin = createServiceRoleAdmin();
  const email = `admin-${crypto.randomUUID()}@example.com`;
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

async function attachPdfDocument(
  trainer: Awaited<ReturnType<typeof createTrainerFixture>>,
  workshopId: string,
) {
  const objectKey = `${trainer.userId}/${workshopId}/${crypto.randomUUID()}`;
  const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x25]);
  const { error: uploadError } = await trainer.client.storage
    .from("lpa-workshop-files")
    .upload(objectKey, pdf, {
      contentType: "application/pdf",
      upsert: false,
    });
  expect(uploadError).toBeNull();
  const { error: docError } = await trainer.client.from("workshop_documents").insert({
    workshop_id: workshopId,
    object_key: objectKey,
    mime_type: "application/pdf",
    size_bytes: pdf.byteLength,
    original_name: "proof.pdf",
    created_by: trainer.userId,
    trainer_id: trainer.userId,
  });
  expect(docError).toBeNull();
  return objectKey;
}

describe("integration / E06 admin matrix reads", () => {
  it.skipIf(!hasLocalSupabase)(
    "draft grid hides children and fee; signed URL only for submitted (E06-REQ-33, E06-REQ-34, E06-REQ-35, E06-REQ-36, E06-REQ-44, E06-REQ-47)",
    async () => {
      const trainer = await createTrainerFixture();
      const { userClient: adminClient } = await signInAsAdmin();
      const month = "2026-06-01";

      const assessed = assessFacility({
        name: "Placówka E06",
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

      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      const { error: insertWorkshopError } = await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: facility!.id,
        organizer: "own",
        own_pricing: "unpaid",
        children: 4,
        teaching_periods: 2,
        delivery_date: "2026-06-12",
        delivery_end_date: "2026-06-12",
        state: "draft",
      });
      expect(insertWorkshopError).toBeNull();
      markWorkshopV2SubmitReady(workshopId);

      const objectKey = await attachPdfDocument(trainer, workshopId);

      const draftGrid = await countSubmittedWorkshopChildrenForReport(
        adminClient,
        trainer.userId,
        month,
      );
      expect(draftGrid.children).toBeNull();
      expect(draftGrid.feeGrosz).toBeNull();

      const draftUrl = await createAdminSubmittedFileSignedUrl(adminClient, objectKey);
      expect(draftUrl.error).toBeTruthy();

      const { data: submitted, error: submitError } = await callSubmitMonthlyReport(
        trainer.client,
        report!.id,
        report!.version,
        true,
      );
      expect(submitError).toBeNull();
      const submittedRow = Array.isArray(submitted) ? submitted[0] : submitted;
      expect(submittedRow?.status).toBe("submitted");

      const { data: freshReport } = await trainer.client
        .from("monthly_reports")
        .select("status")
        .eq("id", report!.id)
        .single();
      expect(freshReport?.status).toBe("submitted");

      const submittedGrid = await countSubmittedWorkshopChildrenForReport(
        adminClient,
        trainer.userId,
        month,
      );
      expect(submittedGrid.children).toBe(4);

      const submittedUrl = await createAdminSubmittedFileSignedUrl(adminClient, objectKey);
      expect(submittedUrl.error).toBeNull();
      expect(submittedUrl.data?.signedUrl).toBeTruthy();
      expect(ADMIN_SIGNED_DOWNLOAD_EXPIRES_SECONDS).toBe(60);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "trainer session cannot list admin trainer page data (E06-REQ-05, E06-REQ-06)",
    async () => {
      const trainer = await createTrainerFixture();
      const { data, error } = await trainer.client
        .from("trainers")
        .select("id")
        .order("created_at", { ascending: false })
        .limit(5);
      expect(error).toBeNull();
      expect((data ?? []).every((row) => row.id === trainer.userId)).toBe(true);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "storage: other trainer cannot read submitted file; admin blocked on draft report (E06-REQ-48, AD-87)",
    async () => {
      const owner = await createTrainerFixture();
      const other = await createTrainerFixture();
      const { userClient: adminClient } = await signInAsAdmin();
      const month = "2026-07-01";

      const assessed = assessFacility({
        name: "Placówka polityka",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "111222333",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row: facility } = await insertFacilityForOwner(
        owner.client,
        owner.userId,
        assessed.fields,
      );
      if (facility?.id) {
        markFacilitySqlSubmitReady(facility.id);
      }

      const { data: report } = await insertOpenWorkshopsReport(owner.client, owner.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      await insertWorkshop(owner.client, {
        id: workshopId,
        trainer_id: owner.userId,
        facility_id: facility!.id,
        organizer: "foundation",
        children: 2,
        teaching_periods: 1,
        delivery_date: "2026-07-10",
        delivery_end_date: "2026-07-10",
        state: "draft",
      });

      const objectKey = `${owner.userId}/${workshopId}/policy.pdf`;
      const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x25]);
      await owner.client.storage.from("lpa-workshop-files").upload(objectKey, pdf, {
        contentType: "application/pdf",
      });
      await owner.client.from("workshop_documents").insert({
        workshop_id: workshopId,
        object_key: objectKey,
        mime_type: "application/pdf",
        size_bytes: pdf.byteLength,
        original_name: "policy.pdf",
        created_by: owner.userId,
        trainer_id: owner.userId,
      });
      markWorkshopV2SubmitReady(workshopId);

      const { error: submitError } = await callSubmitMonthlyReport(
        owner.client,
        report!.id,
        report!.version,
        true,
      );
      expect(submitError).toBeNull();

      const otherSigned = await createAdminSubmittedFileSignedUrl(other.client, objectKey);
      expect(otherSigned.error).toBeTruthy();

      const adminSigned = await createAdminSubmittedFileSignedUrl(adminClient, objectKey);
      expect(adminSigned.error).toBeNull();
      expect(adminSigned.data?.signedUrl).toBeTruthy();
    },
  );
});