import { describe, expect, it, vi } from "vitest";

import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { NOT_FOUND_MESSAGE } from "@/features/facilities/domain/facility-messages";
import {
  archiveOwnFacility,
  insertFacilityForOwner,
} from "@/features/facilities/repositories/facilities-repository";

import { createTrainerFixture, hasLocalSupabaseForFixtures } from "../support/fixtures";

const hasLocalSupabase = hasLocalSupabaseForFixtures();

async function insertSampleFacility(
  userClient: Awaited<ReturnType<typeof createTrainerFixture>>["client"],
  userId: string,
  name: string,
) {
  const assessed = assessFacility({
    name,
    kind: "school",
    city: "Miasto przykładowe",
    postalCode: "00-000",
    phone: "123",
  });
  expect(assessed.ok).toBe(true);
  if (!assessed.ok) {
    throw new Error("fixture assess failed");
  }
  const { row, error } = await insertFacilityForOwner(userClient, userId, assessed.fields);
  expect(error).toBeNull();
  expect(row?.id).toBeTruthy();
  return row!.id;
}

describe("integration / E09 facility archive ownership (FR-128, REQ-20-08)", () => {
  it.skipIf(!hasLocalSupabase)(
    "owner archives own facility; trainer B cannot set trainer A archived_at",
    async () => {
      const a = await createTrainerFixture();
      const b = await createTrainerFixture();
      const facilityId = await insertSampleFacility(a.client, a.userId, "Placówka przykładowa A");
      const actionTargetId = await insertSampleFacility(
        a.client,
        a.userId,
        "Placówka przykładowa B",
      );

      const bArchive = await archiveOwnFacility(b.client, b.userId, facilityId);
      expect(bArchive.error).toBeNull();
      expect(bArchive.updated).toBe(false);

      const { data: stillActive, error: readActiveError } = await a.client
        .from("facilities")
        .select("archived_at")
        .eq("id", facilityId)
        .single();
      expect(readActiveError).toBeNull();
      expect(stillActive?.archived_at).toBeNull();

      const ownerArchive = await archiveOwnFacility(a.client, a.userId, facilityId);
      expect(ownerArchive.error).toBeNull();
      expect(ownerArchive.updated).toBe(true);

      vi.resetModules();
      vi.doMock("@/lib/supabase/server", () => ({
        createServerSupabaseClient: vi.fn(async () => b.client),
      }));
      const { archiveFacilityAction } = await import(
        "@/features/facilities/actions/archive-facility-action"
      );
      const actionResult = await archiveFacilityAction({ facilityId: actionTargetId });
      expect(actionResult.ok).toBe(false);
      if (!actionResult.ok) {
        expect(actionResult.formError).toBe(NOT_FOUND_MESSAGE);
      }

      const { data: actionTargetRow, error: actionTargetError } = await a.client
        .from("facilities")
        .select("archived_at")
        .eq("id", actionTargetId)
        .single();
      expect(actionTargetError).toBeNull();
      expect(actionTargetRow?.archived_at).toBeNull();
    },
  );
});