import { describe, expect, it, vi } from "vitest";

import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  listWorkshopsForTrainerMonth,
} from "@/features/report/repositories/workshops-repository";
import { REPORT_MONTH_MISMATCH_MESSAGE } from "@/features/report/domain/workshop-report";

import {
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  setTrainerFirstReportingMonth,
} from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function importActionWithClient<T>(userClient: T) {
  vi.resetModules();
  vi.doMock("@/lib/supabase/server", () => ({
    createServerSupabaseClient: vi.fn(async () => userClient),
  }));
  return userClient;
}

describe("integration / story 15 report month", () => {
  it.skipIf(!hasLocalSupabase)(
    "insert picks delivery month when that open month differs from client shell (REQ-15-05)",
    async () => {
      const trainer = await createTrainerFixture();
      setTrainerFirstReportingMonth(trainer.userId, "2026-10-01");
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka insert delivery",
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

      const result = await saveWorkshopDraftAction({
        reportMonth: "2026-10-01",
        facilityId: facility!.id,
        model: "own_unpaid",
        children: null,
        teachingPeriods: null,
        deliveryDate: "2026-11-12",
        deliveryEndDate: "2026-11-12",
      });
      expect(result.ok).toBe(true);
      if (!result.ok) {
        return;
      }
      expect(result.reportMonth).toBe("2026-11-01");

      const { data: rows } = await listWorkshopsForTrainerMonth(
        trainer.client,
        trainer.userId,
        "2026-11-01",
      );
      expect(rows?.some((row) => row.id === result.workshopId)).toBe(true);
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "update rejects another open obligation month in the payload (REQ-15-08)",
    async () => {
      const trainer = await createTrainerFixture();
      setTrainerFirstReportingMonth(trainer.userId, "2026-10-01");
      await importActionWithClient(trainer.client);
      const { saveWorkshopDraftAction } = await import(
        "@/features/report/actions/save-workshop-draft-action"
      );

      const assessed = assessFacility({
        name: "Placówka tamper month",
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

      const storedMonth = "2026-12-01";
      const first = await saveWorkshopDraftAction({
        reportMonth: storedMonth,
        facilityId: facility!.id,
        model: "own_unpaid",
        children: 2,
        teachingPeriods: null,
        deliveryDate: "2026-12-08",
        deliveryEndDate: "2026-12-08",
      });
      expect(first.ok).toBe(true);
      if (!first.ok) {
        return;
      }

      const tampered = await saveWorkshopDraftAction({
        reportMonth: "2026-11-01",
        reportId: first.reportId,
        reportVersion: first.reportVersion,
        workshopId: first.workshopId,
        version: first.workshopVersion,
        facilityId: facility!.id,
        model: "own_unpaid",
        children: 2,
        teachingPeriods: null,
        deliveryDate: "2026-12-08",
        deliveryEndDate: "2026-12-08",
      });
      expect(tampered.ok).toBe(false);
      if (tampered.ok) {
        return;
      }
      expect(tampered.fieldErrors?.deliveryDate).toBe(REPORT_MONTH_MISMATCH_MESSAGE);

      const { data: row } = await trainer.client
        .from("workshops")
        .select("report_month")
        .eq("id", first.workshopId)
        .single();
      expect(row?.report_month).toBe(storedMonth);
    },
  );
});