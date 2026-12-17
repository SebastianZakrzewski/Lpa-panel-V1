import { describe, expect, it, vi } from "vitest";

import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";
import { insertFacilityForOwner } from "@/features/facilities/repositories/facilities-repository";
import { callSubmitMonthlyReport, insertWorkshop } from "@/features/report/repositories/workshops-repository";
import {
  insertOpenWorkshopsReport,
} from "@/features/report/repositories/monthly-reports-repository";

import { createTrainerFixture, hasLocalSupabaseForFixtures, markFacilitySqlSubmitReady, markWorkshopV2SubmitReady } from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function seedDraftWorkshop(trainer: Awaited<ReturnType<typeof createTrainerFixture>>, month: string) {
  const assessed = assessFacility({
    name: "Placówka warsztat",
    kind: "school",
    city: "Miasto",
    postalCode: "00-001",
    phone: "123456789",
  });
  expect(assessed.ok).toBe(true);
  if (!assessed.ok) {
    throw new Error("assess failed");
  }
  const { row: facility } = await insertFacilityForOwner(trainer.client, trainer.userId, assessed.fields);
  expect(facility?.id).toBeTruthy();
  markFacilitySqlSubmitReady(facility!.id);
  await insertOpenWorkshopsReport(trainer.client, trainer.userId, month);
  const workshopId = crypto.randomUUID();
  const { error } = await insertWorkshop(trainer.client, {
    id: workshopId,
    trainer_id: trainer.userId,
    report_month: month,
    facility_id: facility!.id,
    state: "draft",
    organizer: "own",
    own_pricing: "unpaid",
  });
  expect(error).toBeNull();
  markWorkshopV2SubmitReady(workshopId);
  return { workshopId, facilityId: facility!.id };
}

describe("integration / E09 workshop draft delete (REQ-21-06, REQ-21-07)", () => {
  it.skipIf(!hasLocalSupabase)(
    "owner deletes own draft; trainer B cannot delete trainer A workshop; report_month unchanged",
    async () => {
      const a = await createTrainerFixture();
      const b = await createTrainerFixture();
      const month = "2026-03-01";
      const { workshopId } = await seedDraftWorkshop(a, month);
      const { workshopId: bWorkshopId } = await seedDraftWorkshop(b, month);

      const { data: beforeMonth } = await a.client
        .from("workshops")
        .select("report_month")
        .eq("id", workshopId)
        .single();
      expect(beforeMonth?.report_month).toBe(month);

      vi.resetModules();
      vi.doMock("@/lib/supabase/server", () => ({
        createServerSupabaseClient: vi.fn(async () => b.client),
      }));
      const { deleteWorkshopAction } = await import(
        "@/features/report/actions/delete-workshop-action"
      );
      const denied = await deleteWorkshopAction({ workshopId });
      expect(denied.ok).toBe(false);
      if (!denied.ok) {
        expect(denied.formError).toBe(NOT_FOUND_MESSAGE);
      }

      const { data: stillThere } = await a.client
        .from("workshops")
        .select("id, report_month")
        .eq("id", workshopId)
        .maybeSingle();
      expect(stillThere?.id).toBe(workshopId);
      expect(stillThere?.report_month).toBe(month);

      vi.resetModules();
      vi.doMock("@/lib/supabase/server", () => ({
        createServerSupabaseClient: vi.fn(async () => a.client),
      }));
      const { deleteWorkshopAction: ownerDelete } = await import(
        "@/features/report/actions/delete-workshop-action"
      );
      const allowed = await ownerDelete({ workshopId });
      expect(allowed.ok).toBe(true);

      const { data: gone } = await a.client
        .from("workshops")
        .select("id")
        .eq("id", workshopId)
        .maybeSingle();
      expect(gone).toBeNull();

      const { data: bRow } = await b.client.from("workshops").select("id").eq("id", bWorkshopId).maybeSingle();
      expect(bRow?.id).toBe(bWorkshopId);
    },
  );

  it.skipIf(!hasLocalSupabase)("refuses delete when monthly report is submitted", async () => {
    const trainer = await createTrainerFixture();
    const assessed = assessFacility({
      name: "Placówka E09 złożona",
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
    const { error: insertError } = await insertWorkshop(trainer.client, {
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
    expect(insertError).toBeNull();
    markWorkshopV2SubmitReady(workshopId);

    const { error: submitError } = await callSubmitMonthlyReport(
      trainer.client,
      report!.id,
      report!.version,
      true,
    );
    expect(submitError).toBeNull();

    vi.resetModules();
    vi.doMock("@/lib/supabase/server", () => ({
      createServerSupabaseClient: vi.fn(async () => trainer.client),
    }));
    const { deleteWorkshopAction } = await import(
      "@/features/report/actions/delete-workshop-action"
    );
    const result = await deleteWorkshopAction({ workshopId });
    expect(result.ok).toBe(false);

    const { data: row } = await trainer.client
      .from("workshops")
      .select("report_month")
      .eq("id", workshopId)
      .single();
    expect(row?.report_month).toBe(month);
  });
});