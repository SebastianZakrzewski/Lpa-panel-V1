import { describe, expect, it } from "vitest";

import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  filterWorkshopListRows,
  mapWorkshopListRow,
} from "@/features/report/domain/moje-warsztaty-workshop-list";
import { insertOpenWorkshopsReport } from "@/features/report/repositories/monthly-reports-repository";
import { insertWorkshop, listWorkshopsForTrainer } from "@/features/report/repositories/workshops-repository";
import {
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  markFacilitySqlSubmitReady,
} from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

describe("integration / E08-07 Moje warsztaty", () => {
  it.skipIf(!hasLocalSupabase)(
    "repository returns trainer workshops filtered by year/facility in domain (E08-07-REQ-02/03)",
    async () => {
      const trainer = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka lista",
        kind: "school",
        city: "Miasto",
        postalCode: "00-001",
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
      if (!facility) {
        throw new Error("facility insert failed");
      }
      markFacilitySqlSubmitReady(facility.id);

      await insertOpenWorkshopsReport(trainer.client, trainer.userId, "2026-01-01");
      await insertOpenWorkshopsReport(trainer.client, trainer.userId, "2025-11-01");
      await insertWorkshop(trainer.client, {
        id: crypto.randomUUID(),
        trainer_id: trainer.userId,
        report_month: "2026-01-01",
        facility_id: facility.id,
        state: "draft",
        organizer: "foundation",
      });
      await insertWorkshop(trainer.client, {
        id: crypto.randomUUID(),
        trainer_id: trainer.userId,
        report_month: "2025-11-01",
        facility_id: facility.id,
        state: "draft",
        organizer: "foundation",
      });

      const { data: reports } = await trainer.client
        .from("monthly_reports")
        .select("month, status")
        .eq("trainer_id", trainer.userId);
      const reportByMonth = new Map(
        (reports ?? []).map((row) => [row.month, row.status] as const),
      );

      const { data: all } = await listWorkshopsForTrainer(trainer.client, trainer.userId);
      const rows = (all ?? []).map((row) => ({
        id: row.id,
        reportMonth: row.report_month,
        facilityId: row.facility_id,
        facilityName: (row.facilities as { name: string } | null)?.name ?? "—",
        deliveryDate: row.delivery_date,
        deliveryEndDate: row.delivery_end_date,
        organizer: row.organizer,
        ownPricing: row.own_pricing,
        reportStatus: reportByMonth.get(row.report_month),
      }));

      expect(filterWorkshopListRows(rows, 2026, facility.id)).toHaveLength(1);
      expect(mapWorkshopListRow(filterWorkshopListRows(rows, 2026, facility.id)[0]!).statusLabel).toBe(
        "Szkic",
      );
    },
  );
});