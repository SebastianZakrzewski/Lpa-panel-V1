import { describe, expect, it } from "vitest";

import { buildSettlementLedger } from "@/features/settlements/domain/settlement-ledger";
import { listTrainerSettlementLines } from "@/features/settlements/repositories/settlement-ledger-repository";
import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { callSubmitMonthlyReport } from "@/features/report/repositories/workshops-repository";
import { insertOpenWorkshopsReport } from "@/features/report/repositories/monthly-reports-repository";
import { insertWorkshop } from "@/features/report/repositories/workshops-repository";
import {
  createTrainerFixture,
  hasLocalSupabaseForFixtures,
  insertSettlementAgreementRates,
  markFacilitySqlSubmitReady,
  markWorkshopV2SubmitReady,
} from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

describe("integration / story F4 settlement submit (BUG-017)", () => {
  it.skipIf(!hasLocalSupabase)(
    "submit populates settlements for own unpaid workshop",
    async () => {
      insertSettlementAgreementRates({ childRateGrosz: 120 });
      const trainer = await createTrainerFixture();
      const assessed = assessFacility({
        name: "Placówka rozliczenia",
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

      const month = "2026-09-01";
      const { data: report } = await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
      expect(report).toBeTruthy();

      const workshopId = crypto.randomUUID();
      await insertWorkshop(trainer.client, {
        id: workshopId,
        trainer_id: trainer.userId,
        facility_id: row!.id,
        organizer: "own",
        own_pricing: "unpaid",
        children: 2,
        delivery_date: "2026-09-10",
        delivery_end_date: "2026-09-10",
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

      const { error } = await callSubmitMonthlyReport(trainer.client, report!.id, report!.version, true);
      expect(error).toBeNull();

      const { lines, error: readError } = await listTrainerSettlementLines(trainer.client, trainer.userId);
      expect(readError).toBe(false);
      expect(lines.some((item) => item.id && item.billingModel === "own_unpaid")).toBe(true);

      const ledger = buildSettlementLedger(lines);
      expect(ledger.payFoundation.pendingGrosz).toBe(0);
      expect(ledger.payFoundation.accruedGrosz).toBe(0);
      expect(ledger.lines.some((row) => row.billingModelLabel === "Realizacja własna nieodpłatna")).toBe(
        true,
      );
    },
  );
});