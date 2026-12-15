import { describe, expect, it } from "vitest";

import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import {
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";
import { callSubmitMonthlyReport, insertWorkshop } from "@/features/report/repositories/workshops-repository";

import {
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
} from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

describe("integration / E03 month report", () => {
  it.skipIf(!hasLocalSupabase)(
    "signed upload path uses only the trainer prefix (E03-REQ-117)",
    async () => {
      const a = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka E03",
        kind: "school",
        city: "Miasto",
        postalCode: "00-000",
        phone: "123456789",
      });
      expect(assessed.ok).toBe(true);
      if (!assessed.ok) {
        return;
      }
      const { row } = await insertFacilityForOwner(a.client, a.userId, assessed.fields);
      const workshopId = crypto.randomUUID();
      await insertWorkshop(a.client, {
        id: workshopId,
        trainer_id: a.userId,
        facility_id: row!.id,
        organizer: "own",
        own_pricing: "unpaid",
        children: 2,
        delivery_date: "2026-05-15",
        delivery_end_date: "2026-05-15",
        state: "draft",
      });

      const { data, error } = await a.client.storage
        .from("lpa-workshop-files")
        .createSignedUploadUrl(`${a.userId}/${workshopId}/${crypto.randomUUID()}`);
      expect(error).toBeNull();
      expect(data?.path?.startsWith(`${a.userId}/`)).toBe(true);

      const b = await createTrainerFixture();
      const denied = await b.client.storage
        .from("lpa-workshop-files")
        .createSignedUploadUrl(`${a.userId}/${workshopId}/${crypto.randomUUID()}`);
      expect(denied.error).toBeTruthy();
    },
  );

  it.skipIf(!hasLocalSupabase)(
    "submit_monthly_report is atomic for a KF workshop (E03-REQ-69)",
    async () => {
      const trainer = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka złożenia",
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
      const month = "2026-06-01";
      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      const { error: insertWorkshopError } = await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: row!.id,
        organizer: "foundation",
        teaching_periods: 2,
        children: 3,
        delivery_date: "2026-06-12",
        delivery_end_date: "2026-06-12",
        state: "draft",
      });
      expect(insertWorkshopError).toBeNull();

      const { data: submitted, error } = await callSubmitMonthlyReport(
        trainer.client,
        report!.id,
        report!.version,
      );
      expect(error).toBeNull();
      const rowResult = Array.isArray(submitted) ? submitted[0] : submitted;
      expect(rowResult?.status).toBe("submitted");
    },
  );
});