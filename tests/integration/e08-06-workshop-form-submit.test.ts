import { describe, expect, it, vi } from "vitest";

import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  callChooseZeroMonthlyReport,
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";
import {
  callSubmitMonthlyReport,
  insertWorkshop,
} from "@/features/report/repositories/workshops-repository";
import {
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  insertSettlementAgreementRates,
  markFacilitySqlSubmitReady,
  markWorkshopV2SubmitReady,
} from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function importActionWithClient<T>(userClient: T) {
  vi.resetModules();
  vi.doMock("@/lib/supabase/server", () => ({
    createServerSupabaseClient: vi.fn(async () => userClient),
  }));
  return userClient;
}

describe("integration / E08-06 workshop form and submit", () => {
  it.skipIf(!hasLocalSupabase)(
    "draft saves with null dates and v2 fields empty (E08-06-REQ-02)",
    async () => {
      const trainer = await createTrainerFixture();
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );
      const assessed = assessFacility({
        name: "Placówka szkic",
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
      markFacilitySqlSubmitReady(facility!.id);

      const month = "2026-10-01";
      const result = await saveWorkshopDraftAction({
        reportMonth: month,
        facilityId: facility!.id,
        model: "own_unpaid",
        children: null,
        teachingPeriods: null,
        deliveryDate: "",
        deliveryEndDate: "",
        fundingSourceCode: "",
        fundingDescription: "",
        foundationOrderNumber: "",
        groupCount: null,
        classes: "",
        ageFrom: null,
        ageTo: null,
        coTrainerText: "   ",
        courseText: "",
      });
      expect(result.ok).toBe(true);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "declared submit stores declaration and rejects two-arg RPC (E08-06-REQ-09, E08-06-REQ-10)",
    async () => {
      const trainer = await createTrainerFixture();
      const month = "2026-11-01";
      const chosen = await callChooseZeroMonthlyReport(trainer.client, month);
      const row = Array.isArray(chosen.data) ? chosen.data[0] : chosen.data;
      expect(row?.kind).toBe("zero");

      const twoArg = await callSubmitMonthlyReport(trainer.client, row!.id, row!.version, false);
      expect(twoArg.error).toBeTruthy();

      const legacy = await trainer.client.rpc("submit_monthly_report", {
        p_report_id: row!.id,
        p_version: row!.version,
      });
      expect(legacy.error).toBeTruthy();

      const submit = await callSubmitMonthlyReport(trainer.client, row!.id, row!.version, true);
      expect(submit.error).toBeNull();
      const submitted = Array.isArray(submit.data) ? submit.data[0] : submit.data;
      expect(submitted?.declaration_by).toBe(trainer.userId);
      expect(submitted?.declaration_at).toBeTruthy();
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "complete five-field facility with optional nulls can submit (E08-06-REQ-15)",
    async () => {
      const trainer = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka kompletna",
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
      markFacilitySqlSubmitReady(facility!.id);

      const month = "2026-12-01";
      insertSettlementAgreementRates({ hourRateGrosz: 100 });
      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      const workshopId = crypto.randomUUID();
      await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: facility!.id,
        organizer: "foundation",
        teaching_periods: 1,
        children: 2,
        delivery_date: "2026-12-10",
        delivery_end_date: "2026-12-10",
        state: "draft",
      });
      markWorkshopV2SubmitReady(workshopId);

      const { error } = await callSubmitMonthlyReport(
        trainer.client,
        report!.id,
        report!.version,
        true,
      );
      expect(error).toBeNull();
    },
  );
});