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
  callReplaceWorkshopDocument,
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

describe("integration / E06 admin matrix reads", () => {
  it.skipIf(!hasLocalSupabase)(
    "draft grid hides children and fee; signed URL only for submitted (E06-REQ-33–36, E06-REQ-44, E06-REQ-47)",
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

      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: facility!.id,
        organizer: "own",
        own_pricing: "paid",
        children: 4,
        teaching_periods: 2,
        delivery_date: "2026-06-12",
        delivery_end_date: "2026-06-12",
        state: "draft",
        frozen_amount_grosz: 12000,
      });

      const objectKey = `${trainer.userId}/${workshopId}/proof.pdf`;
      await callReplaceWorkshopDocument(trainer.client, {
        workshopId,
        objectKey,
        mimeType: "application/pdf",
        sizeBytes: 1024,
        originalName: "proof.pdf",
      });

      const draftGrid = await countSubmittedWorkshopChildrenForReport(
        adminClient,
        trainer.userId,
        month,
      );
      expect(draftGrid.children).toBeNull();
      expect(draftGrid.feeGrosz).toBeNull();

      const draftUrl = await createAdminSubmittedFileSignedUrl(adminClient, objectKey);
      expect(draftUrl.error).toBeTruthy();

      await callSubmitMonthlyReport(trainer.client, report!.id, report!.version);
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
});