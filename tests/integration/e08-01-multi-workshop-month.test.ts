import { describe, expect, it, vi } from "vitest";

import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";
import {
  callSubmitMonthlyReport,
  insertWorkshop,
  listWorkshopsForTrainerMonth,
} from "@/features/report/repositories/workshops-repository";
import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";

import {
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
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

describe("integration / E08-01 multiple workshops in one month", () => {
  it.skipIf(!hasLocalSupabase)(
    "two workshops share the same report month (E08-01-REQ-03)",
    async () => {
      const trainer = await createTrainerFixture();
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka E08 pierwsza",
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

      const month = "2026-12-01";
      const first = await saveWorkshopDraftAction({
        reportMonth: month,
        facilityId: facility!.id,
        model: "own_unpaid",
        children: 2,
        teachingPeriods: null,
        deliveryDate: "2026-12-05",
        deliveryEndDate: "2026-12-05",
      });
      expect(first.ok).toBe(true);
      if (!first.ok) {
        return;
      }

      const second = await saveWorkshopDraftAction({
        reportMonth: month,
        reportId: first.reportId,
        reportVersion: first.reportVersion,
        facilityId: facility!.id,
        model: "own_unpaid",
        children: 3,
        teachingPeriods: null,
        deliveryDate: "2026-12-18",
        deliveryEndDate: "2026-12-18",
      });
      expect(second.ok).toBe(true);

      const { data: workshops } = await listWorkshopsForTrainerMonth(
        trainer.client,
        trainer.userId,
        month,
      );
      expect(workshops?.length).toBe(2);
      expect(workshops?.every((w) => w.report_month === month)).toBe(true);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "submitted month rejects workshop draft save (E08-01-REQ-04)",
    async () => {
      const trainer = await createTrainerFixture();
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka E08 złożona",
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

      const month = "2026-04-01";
      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: facility!.id,
        organizer: "foundation",
        teaching_periods: 1,
        children: 2,
        delivery_date: "2026-04-12",
        delivery_end_date: "2026-04-12",
        state: "draft",
      });
      markWorkshopV2SubmitReady(workshopId);

      const { error: submitError } = await callSubmitMonthlyReport(
        trainer.client,
        report!.id,
        report!.version,
        true,
      );
      expect(submitError).toBeNull();

      const blocked = await saveWorkshopDraftAction({
        reportMonth: month,
        reportId: report!.id,
        reportVersion: report!.version,
        facilityId: facility!.id,
        model: "kf",
        children: 2,
        teachingPeriods: 1,
        deliveryDate: "2026-04-20",
        deliveryEndDate: "2026-04-20",
      });
      expect(blocked.ok).toBe(false);
      if (!blocked.ok) {
        expect(blocked.formError).toBe(NOT_FOUND_MESSAGE);
      }
    },
  );
});